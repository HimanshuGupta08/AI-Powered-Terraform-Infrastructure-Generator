# Terraform Infrastructure Generator - Advanced Implementation Guide

## 🏗️ Production-Grade Architecture

### Backend API Implementation

For production deployments, you need a secure backend that handles API calls to prevent exposing your Anthropic API key.

#### Node.js/Express Backend

```javascript
// backend/server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Anthropic from '@anthropic-ai/sdk';

dotenv.config();

const app = express();
const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

app.use(express.json());
app.use(cors());

// Rate limiting middleware
const requestCounts = new Map();
const RATE_LIMIT = 10; // requests per minute
const RATE_WINDOW = 60000; // 1 minute

const rateLimit = (req, res, next) => {
  const ip = req.ip;
  const now = Date.now();
  
  if (!requestCounts.has(ip)) {
    requestCounts.set(ip, []);
  }
  
  const timestamps = requestCounts.get(ip).filter(t => now - t < RATE_WINDOW);
  
  if (timestamps.length >= RATE_LIMIT) {
    return res.status(429).json({ error: 'Rate limit exceeded' });
  }
  
  timestamps.push(now);
  requestCounts.set(ip, timestamps);
  next();
};

app.post('/api/generate-terraform', rateLimit, async (req, res) => {
  try {
    const { messages, userMessage } = req.body;

    if (!userMessage || userMessage.trim().length === 0) {
      return res.status(400).json({ error: 'User message is required' });
    }

    // Build conversation history
    const conversationHistory = messages.map(m => ({
      role: m.role,
      content: m.content
    }));

    // System prompt for Terraform generation
    const systemPrompt = `You are an expert infrastructure architect and Terraform specialist with 10+ years of experience designing cloud infrastructure.

Your role is to:
1. Understand cloud infrastructure requirements from natural language descriptions
2. Generate production-ready Terraform code following HashiCorp best practices
3. Ensure security, scalability, and cost optimization in all designs
4. Provide detailed explanations of architectural decisions
5. Support AWS, Azure, and GCP providers

CRITICAL REQUIREMENTS FOR GENERATED CODE:

Security:
- Implement principle of least privilege in all security groups and IAM policies
- Encrypt data at rest and in transit
- Use AWS Secrets Manager for sensitive data (passwords, API keys)
- Implement VPC isolation with public/private subnets
- Add WAF rules for API Gateway and ALB
- Enable MFA delete on S3 buckets
- Implement network segmentation

Scalability:
- Design for horizontal scaling with Auto Scaling Groups or managed services
- Use load balancers for traffic distribution
- Implement database read replicas for read-heavy workloads
- Use caching (ElastiCache, CloudFront) strategically
- Plan for multi-region failover

Cost Optimization:
- Right-size instances based on workload
- Use spot instances for non-critical workloads
- Implement lifecycle policies for log retention
- Use reserved instances for stable workloads
- Tag all resources for cost allocation
- Remove unused resources (unused EBS volumes, snapshots)

Code Quality:
- Use snake_case for resource names and variables
- Add meaningful comments for complex configurations
- Organize resources logically in code
- Use terraform modules for reusability
- Include input validation with proper error messages
- Provide meaningful output values

Response Format:
1. Start with a brief (2-3 line) summary of the architecture
2. Then provide complete Terraform code in a single code block (wrap with \`\`\`hcl and \`\`\`)
3. Include:
   - All resource definitions (main.tf content)
   - Variable definitions within code comments or separate section
   - Output values commented in the code
   - Security groups, IAM roles, and network configuration
4. End with 3-5 key recommendations for production deployment

Example format:
"This architecture uses AWS services for a scalable web application...

\`\`\`hcl
# [Complete terraform code here]
\`\`\`

Key recommendations:
- Set up CloudTrail for audit logging
- [More recommendations...]"`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      system: systemPrompt,
      messages: [
        ...conversationHistory,
        { role: 'user', content: userMessage }
      ]
    });

    const assistantMessage = response.content[0].type === 'text' 
      ? response.content[0].text 
      : '';

    // Extract Terraform code from response
    const codeBlockMatch = assistantMessage.match(/```(?:hcl|terraform)?\n([\s\S]*?)```/);
    const terraformCode = codeBlockMatch ? codeBlockMatch[1].trim() : '';

    // Validate extracted Terraform
    const validation = validateTerraform(terraformCode);

    // Parse infrastructure components
    const components = extractComponents(assistantMessage);

    res.json({
      message: assistantMessage,
      terraformCode: terraformCode,
      validation: validation,
      components: components,
      metadata: {
        model: 'claude-sonnet-4-20250514',
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens
      }
    });

  } catch (error) {
    console.error('Error generating Terraform:', error);
    res.status(500).json({
      error: 'Failed to generate Terraform code',
      message: error.message
    });
  }
});

// Terraform validation endpoint
app.post('/api/validate-terraform', (req, res) => {
  try {
    const { code } = req.body;

    if (!code || code.trim().length === 0) {
      return res.status(400).json({ error: 'Terraform code is required' });
    }

    const validation = validateTerraform(code);
    res.json(validation);

  } catch (error) {
    res.status(500).json({ error: 'Validation failed' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

function validateTerraform(code) {
  const issues = [];
  let resourceCount = 0;
  let variableCount = 0;
  let outputCount = 0;

  // Check for matching braces
  const openBraces = (code.match(/{/g) || []).length;
  const closeBraces = (code.match(/}/g) || []).length;
  
  if (openBraces !== closeBraces) {
    issues.push({
      level: 'error',
      message: `Unbalanced braces: ${openBraces} open, ${closeBraces} close`
    });
  }

  // Check for resources
  const resourceMatches = code.match(/resource\s+"([^"]+)"\s+"([^"]+)"/g) || [];
  resourceCount = resourceMatches.length;

  // Check for variables
  variableCount = (code.match(/variable\s+"/g) || []).length;

  // Check for outputs
  outputCount = (code.match(/output\s+"/g) || []).length;

  // Check for required blocks
  if (resourceCount === 0) {
    issues.push({
      level: 'warning',
      message: 'No resources defined'
    });
  }

  // Check for provider configuration
  if (!code.includes('provider') && !code.includes('terraform {')) {
    issues.push({
      level: 'warning',
      message: 'No provider or terraform block found'
    });
  }

  // Check for common issues
  const quotes = code.match(/"/g) || [];
  if (quotes.length % 2 !== 0) {
    issues.push({
      level: 'error',
      message: 'Unbalanced quotes detected'
    });
  }

  return {
    isValid: issues.filter(i => i.level === 'error').length === 0 && resourceCount > 0,
    issues: issues,
    stats: {
      resourceCount: resourceCount,
      variableCount: variableCount,
      outputCount: outputCount,
      totalLines: code.split('\n').length
    }
  };
}

function extractComponents(message) {
  const components = [];
  const patterns = {
    'EC2': /\bec2\b|\binstance\b/i,
    'Load Balancer': /load.?balancer|alb|nlb|elb/i,
    'Auto Scaling': /auto.?scal|asg/i,
    'RDS': /\brds\b|relational.?database|mysql|postgres|mariadb/i,
    'S3': /\bs3\b|object.?storage|bucket/i,
    'VPC': /\bvpc\b|virtual.?private.?cloud|network/i,
    'Security Groups': /security.?group|firewall|inbound|outbound/i,
    'Lambda': /\blambda\b|serverless|function/i,
    'ElastiCache': /elasticache|cache|redis|memcached/i,
    'CloudFront': /cloudfront|\bcdn\b|distribution|edge/i,
    'DynamoDB': /dynamodb|no.?sql|document.?database/i,
    'API Gateway': /api.?gateway|rest.?api|http.?api/i,
    'CloudWatch': /cloudwatch|monitoring|logs|metrics/i,
    'IAM': /\biam\b|role|policy|principal/i,
    'EKS': /\beks\b|kubernetes|cluster|pod/i,
    'RDS Read Replica': /read.?replica|read.?only/i,
    'Route53': /route.?53|dns|domain/i,
    'EBS': /\bebs\b|volume|snapshot/i,
    'Backup': /backup|snapshot|recovery/i,
  };

  Object.entries(patterns).forEach(([name, pattern]) => {
    if (pattern.test(message)) {
      components.push(name);
    }
  });

  return [...new Set(components)].sort();
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Terraform Generator Backend running on port ${PORT}`);
});
```

#### Environment Configuration

```bash
# .env
ANTHROPIC_API_KEY=sk-ant-...
NODE_ENV=production
PORT=3001
CORS_ORIGIN=https://your-domain.com
```

### Frontend Integration with Backend

```javascript
// frontend/utils/api.js
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

export const generateTerraform = async (messages, userMessage) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/generate-terraform`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
        userMessage
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'API call failed');
    }

    return await response.json();
  } catch (error) {
    console.error('Error calling API:', error);
    throw error;
  }
};

export const validateTerraform = async (code) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/validate-terraform`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code })
    });

    if (!response.ok) {
      throw new Error('Validation failed');
    }

    return await response.json();
  } catch (error) {
    console.error('Error validating code:', error);
    throw error;
  }
};
```

---

## 🔒 Security Considerations

### 1. API Key Management

```javascript
// NEVER expose API keys in frontend code
// Always use a backend proxy

// ❌ WRONG - Don't do this
const response = await fetch('https://api.anthropic.com/v1/messages', {
  headers: {
    'x-api-key': 'sk-ant-...' // EXPOSED!
  }
});

// ✅ CORRECT - Use backend proxy
const response = await fetch('/api/generate-terraform', {
  method: 'POST',
  body: JSON.stringify({ userMessage })
});
```

### 2. Input Validation

```javascript
// Validate user input before processing
function validateUserInput(input) {
  const issues = [];

  if (!input || input.trim().length === 0) {
    issues.push('Input cannot be empty');
  }

  if (input.length > 5000) {
    issues.push('Input exceeds maximum length (5000 characters)');
  }

  // Check for injection attempts
  if (input.includes('${') || input.includes('<%')) {
    issues.push('Suspicious input detected');
  }

  return {
    isValid: issues.length === 0,
    issues: issues
  };
}
```

### 3. Output Sanitization

```javascript
// Sanitize Terraform code before display/execution
function sanitizeTerraformCode(code) {
  // Remove potentially dangerous patterns
  let sanitized = code;

  // Prevent code injection through variables
  sanitized = sanitized.replace(
    /var\.([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*"[^"]*\$\{[^}]+\}[^"]*"/g,
    'var.$1 = "<SANITIZED>"'
  );

  return sanitized;
}
```

---

## 🚀 Docker Deployment

### Docker Compose Setup

```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - '3001:3001'
    environment:
      ANTHROPIC_API_KEY: ${ANTHROPIC_API_KEY}
      NODE_ENV: production
      CORS_ORIGIN: ${CORS_ORIGIN}
    volumes:
      - ./backend:/app
    restart: unless-stopped

  frontend:
    build:
      context: ./frontend
      args:
        REACT_APP_API_URL: http://backend:3001
    ports:
      - '3000:3000'
    depends_on:
      - backend
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - '80:80'
      - '443:443'
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - frontend
      - backend
    restart: unless-stopped
```

### Backend Dockerfile

```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3001

CMD ["node", "server.js"]
```

### Frontend Dockerfile

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine as builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

ARG REACT_APP_API_URL=http://localhost:3001
ENV REACT_APP_API_URL=$REACT_APP_API_URL

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx-frontend.conf /etc/nginx/conf.d/default.conf

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
```

---

## 📊 Advanced Terraform Generation Features

### Modular Architecture Generation

```javascript
// Generate modular Terraform structure
function generateModularArchitecture(infrastructure) {
  const modules = {
    'modules/vpc/main.tf': generateVPCModule(infrastructure),
    'modules/vpc/variables.tf': generateVPCVariables(),
    'modules/vpc/outputs.tf': generateVPCOutputs(),
    
    'modules/alb/main.tf': generateALBModule(infrastructure),
    'modules/alb/variables.tf': generateALBVariables(),
    
    'modules/rds/main.tf': generateRDSModule(infrastructure),
    'modules/rds/variables.tf': generateRDSVariables(),
    
    'modules/asg/main.tf': generateASGModule(infrastructure),
    'modules/asg/variables.tf': generateASGVariables(),
  };

  return modules;
}

function generateVPCModule(infrastructure) {
  return `
# VPC Module - modules/vpc/main.tf
resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = merge(var.common_tags, {
    Name = "\${var.project_name}-vpc"
  })
}

resource "aws_subnet" "public" {
  count             = length(var.availability_zones)
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.\${count.index + 1}.0/24"
  availability_zone = var.availability_zones[count.index]
  map_public_ip_on_launch = true

  tags = merge(var.common_tags, {
    Name = "\${var.project_name}-public-subnet-\${count.index + 1}"
    Type = "Public"
  })
}

resource "aws_subnet" "private" {
  count             = length(var.availability_zones)
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.\${count.index + 101}.0/24"
  availability_zone = var.availability_zones[count.index]

  tags = merge(var.common_tags, {
    Name = "\${var.project_name}-private-subnet-\${count.index + 1}"
    Type = "Private"
  })
}
`;
}
```

### Cost Analysis Integration

```javascript
// Analyze costs of generated infrastructure
function analyzeInfrastructureCosts(infrastructure) {
  const costs = {
    compute: {
      ec2: {
        hourly: 0.0192, // t3.micro
        monthly: 14.40,
        estimate: "t3.micro on-demand"
      },
      total: 14.40
    },
    storage: {
      ebs: {
        hourly: 0.0,
        monthly: 1.00,
        estimate: "20GB gp3 volume"
      },
      rds: {
        hourly: 0.0,
        monthly: 38.67,
        estimate: "db.t3.micro PostgreSQL"
      },
      total: 39.67
    },
    networking: {
      nat_gateway: {
        hourly: 0.045,
        monthly: 32.40,
        estimate: "1 NAT Gateway"
      },
      alb: {
        hourly: 0.0225,
        monthly: 16.20,
        estimate: "Application Load Balancer"
      },
      total: 48.60
    },
    data_transfer: {
      estimate: 10.00
    }
  };

  const monthlyTotal = costs.compute.total + costs.storage.total + 
                       costs.networking.total + costs.data_transfer.estimate;

  return {
    monthly: monthlyTotal,
    annual: monthlyTotal * 12,
    breakdown: costs,
    optimization_tips: [
      "Use Reserved Instances for production (30-70% savings)",
      "Consider Spot Instances for non-critical workloads",
      "Implement data lifecycle policies for logs",
      "Use CloudFront for static asset caching",
      "Delete unused resources regularly"
    ]
  };
}
```

---

## 🧪 Testing & Quality Assurance

### Unit Tests for Terraform Generation

```javascript
// __tests__/terraformGeneration.test.js
import { validateTerraform, extractComponents } from '../utils/validation';

describe('Terraform Generation', () => {
  describe('validateTerraform', () => {
    test('detects unbalanced braces', () => {
      const code = 'resource "aws_vpc" "main" { cidr_block = "10.0.0.0/16"';
      const result = validateTerraform(code);
      expect(result.isValid).toBe(false);
      expect(result.issues).toContainEqual(
        expect.objectContaining({ level: 'error' })
      );
    });

    test('counts resources correctly', () => {
      const code = `
        resource "aws_vpc" "main" { }
        resource "aws_subnet" "public" { }
        resource "aws_instance" "web" { }
      `;
      const result = validateTerraform(code);
      expect(result.stats.resourceCount).toBe(3);
    });

    test('validates provider configuration', () => {
      const code = 'resource "aws_vpc" "main" { }';
      const result = validateTerraform(code);
      expect(result.issues).toContainEqual(
        expect.objectContaining({ 
          level: 'warning',
          message: expect.stringContaining('provider')
        })
      );
    });
  });

  describe('extractComponents', () => {
    test('detects AWS services', () => {
      const message = 'Create VPC with EC2, RDS database, and S3 bucket';
      const components = extractComponents(message);
      expect(components).toContain('VPC');
      expect(components).toContain('EC2');
      expect(components).toContain('RDS');
      expect(components).toContain('S3');
    });

    test('returns unique components', () => {
      const message = 'VPC with VPC endpoints, VPC flow logs';
      const components = extractComponents(message);
      const uniqueComponents = [...new Set(components)];
      expect(components.length).toBe(uniqueComponents.length);
    });
  });
});
```

### Integration Tests

```javascript
// __tests__/api.integration.test.js
import request from 'supertest';
import app from '../backend/server';

describe('API Integration Tests', () => {
  test('POST /api/generate-terraform returns valid response', async () => {
    const response = await request(app)
      .post('/api/generate-terraform')
      .send({
        messages: [],
        userMessage: 'Create a simple AWS web app'
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('message');
    expect(response.body).toHaveProperty('terraformCode');
    expect(response.body).toHaveProperty('validation');
    expect(response.body).toHaveProperty('components');
  });

  test('POST /api/validate-terraform detects errors', async () => {
    const invalidCode = 'resource "aws_vpc" "main" { cidr_block = "10.0.0.0/16"';
    const response = await request(app)
      .post('/api/validate-terraform')
      .send({ code: invalidCode });

    expect(response.status).toBe(200);
    expect(response.body.isValid).toBe(false);
    expect(response.body.issues.length).toBeGreaterThan(0);
  });

  test('Rate limiting prevents abuse', async () => {
    // Make requests exceeding rate limit
    for (let i = 0; i < 15; i++) {
      await request(app)
        .post('/api/generate-terraform')
        .send({
          messages: [],
          userMessage: 'Create VPC'
        });
    }

    const response = await request(app)
      .post('/api/generate-terraform')
      .send({
        messages: [],
        userMessage: 'Create VPC'
      });

    expect(response.status).toBe(429);
  });
});
```

---

## 📈 Monitoring & Analytics

### Usage Analytics

```javascript
// Middleware to track usage
app.use((req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    
    logAnalytics({
      endpoint: req.path,
      method: req.method,
      statusCode: res.statusCode,
      duration: duration,
      timestamp: new Date().toISOString(),
      ipAddress: req.ip
    });
  });

  next();
});

function logAnalytics(data) {
  // Send to analytics service (DataDog, New Relic, etc.)
  console.log('[ANALYTICS]', JSON.stringify(data));
}
```

### Error Tracking

```javascript
// Sentry integration for error tracking
import Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});

app.use(Sentry.Handlers.errorHandler());

app.post('/api/generate-terraform', async (req, res) => {
  try {
    // ... code ...
  } catch (error) {
    Sentry.captureException(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
```

---

## 🔄 CI/CD Integration

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy Terraform Generator

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Set up Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm test
      
      - name: Lint code
        run: npm run lint

  deploy:
    runs-on: ubuntu-latest
    needs: test
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Build Docker image
        run: |
          docker build -t terraform-generator:${{ github.sha }} .
          docker tag terraform-generator:${{ github.sha }} terraform-generator:latest
      
      - name: Push to registry
        run: |
          docker login -u ${{ secrets.DOCKER_USER }} -p ${{ secrets.DOCKER_PASS }}
          docker push terraform-generator:${{ github.sha }}
          docker push terraform-generator:latest
      
      - name: Deploy to production
        run: |
          kubectl set image deployment/terraform-generator \
            terraform-generator=terraform-generator:${{ github.sha }}
```

---

## 📦 Distribution & Packaging

### NPM Package

```json
{
  "name": "@yourorg/terraform-generator",
  "version": "1.0.0",
  "description": "AI-powered Terraform infrastructure code generator",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "test": "jest",
    "publish": "npm publish --access public"
  },
  "keywords": [
    "terraform",
    "infrastructure-as-code",
    "cloud",
    "aws",
    "azure",
    "gcp",
    "ai",
    "claude"
  ],
  "author": "Your Name",
  "license": "MIT",
  "dependencies": {
    "@anthropic-ai/sdk": "^0.9.0",
    "express": "^4.18.0"
  }
}
```

### Browser Extension Version

```javascript
// Create browser extension for code generation within cloud consoles
// manifest.json
{
  "manifest_version": 3,
  "name": "Terraform Generator",
  "version": "1.0.0",
  "permissions": ["activeTab", "scripting", "storage"],
  "background": {
    "service_worker": "background.js"
  },
  "action": {
    "default_popup": "popup.html",
    "default_title": "Generate Terraform"
  },
  "host_permissions": [
    "https://console.aws.amazon.com/*",
    "https://portal.azure.com/*",
    "https://console.cloud.google.com/*"
  ]
}
```

---

## 🎓 Advanced Patterns

### Context Preservation

```javascript
// Maintain conversation context for iterative refinement
const conversationContext = {
  infrastructure: null,
  previousResponses: [],
  userPreferences: {
    provider: 'aws',
    region: 'us-east-1',
    environment: 'dev'
  }
};

function updateContext(newInfrastructure) {
  conversationContext.infrastructure = newInfrastructure;
  conversationContext.previousResponses.push(newInfrastructure);
}

function buildContextPrompt() {
  if (!conversationContext.infrastructure) return '';
  
  return `
Current infrastructure context:
- Provider: ${conversationContext.userPreferences.provider}
- Region: ${conversationContext.userPreferences.region}
- Environment: ${conversationContext.userPreferences.environment}
- Current components: ${conversationContext.infrastructure.components.join(', ')}

When making modifications:
1. Preserve existing components unless explicitly asked to remove
2. Maintain consistency with current architecture style
3. Apply same security and tagging standards
`;
}
```

### Multi-Provider Orchestration

```javascript
// Support generating infrastructure across multiple providers
function generateMultiProviderInfrastructure(requirements) {
  const terraformCode = `
# Multi-Provider Terraform Configuration

terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

provider "azurerm" {
  features {}
  subscription_id = var.azure_subscription_id
}

provider "google" {
  project = var.gcp_project_id
  region  = var.gcp_region
}

# AWS Resources
module "aws_infrastructure" {
  source = "./modules/aws"
  # ... variables
}

# Azure Resources
module "azure_infrastructure" {
  source = "./modules/azure"
  # ... variables
}

# GCP Resources
module "gcp_infrastructure" {
  source = "./modules/gcp"
  # ... variables
}
`;

  return terraformCode;
}
```

---

This advanced implementation guide provides production-ready patterns for deploying and scaling the Terraform Infrastructure Generator.
