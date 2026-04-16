# Terraform Infrastructure Generator - Complete Documentation

## 🚀 Overview

The **Terraform Infrastructure Generator** is an AI-powered web application that converts natural language descriptions of cloud infrastructure into production-ready Terraform code. It leverages Claude's language understanding to interpret complex infrastructure requirements and generates best-practice infrastructure-as-code (IaC) across AWS, Azure, and GCP.

### Key Features

✅ **Natural Language Interface** - Describe infrastructure in plain English  
✅ **Multi-Cloud Support** - AWS, Azure, GCP provider support  
✅ **Production-Ready Code** - Best practices, modular, secure  
✅ **Real-Time Generation** - Instant Terraform code generation  
✅ **Syntax Validation** - Built-in validation with error detection  
✅ **Full Project Generation** - main.tf, variables.tf, outputs.tf, backend.tf  
✅ **Architecture Visualization** - Component detection and visualization  
✅ **Code Export** - Copy, download, and version control ready  

---

## 📋 System Architecture

```
┌─────────────────────────────────────────────────────────┐
│           React Frontend Application                     │
│  ┌──────────────────────────────────────────────────┐   │
│  │ Chat Interface | Code Editor | Architecture View│   │
│  └──────────────────────────────────────────────────┘   │
└────────────────┬────────────────────────────────────────┘
                 │
                 ↓ (Natural Language Request)
┌─────────────────────────────────────────────────────────┐
│           Claude API (claude-sonnet-4)                   │
│  ┌──────────────────────────────────────────────────┐   │
│  │ • Infrastructure Understanding                   │   │
│  │ • Best Practice Application                      │   │
│  │ • Terraform Code Generation                      │   │
│  │ • Architecture Decision Explanation              │   │
│  └──────────────────────────────────────────────────┘   │
└────────────────┬────────────────────────────────────────┘
                 │
                 ↓ (Terraform Code + Explanation)
┌─────────────────────────────────────────────────────────┐
│         Frontend Processing & Validation                │
│  ┌──────────────────────────────────────────────────┐   │
│  │ • Syntax Validation                              │   │
│  │ • Component Extraction                           │   │
│  │ • Multi-File Project Generation                  │   │
│  │ • Export to File System                          │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 🛠️ Installation & Setup

### Requirements

- **Node.js** 18+
- **npm** or **yarn**
- **Anthropic API Key** (get from https://console.anthropic.com)

### Local Development Setup

```bash
# 1. Create React app or add to existing project
npx create-react-app terraform-generator
cd terraform-generator

# 2. Replace src/App.js with terraform-generator.jsx content

# 3. Install dependencies (should already be included)
npm install

# 4. Set your API key (in browser console or environment)
# Note: API calls are made from browser to Claude API

# 5. Start development server
npm start
```

### Environment Setup

The application makes API calls directly from the browser. You have two options:

**Option A: Use a Backend Proxy** (Recommended for Production)
```javascript
// Create a backend endpoint that handles API calls
// This prevents exposing your API key in the browser

// Example Node.js/Express backend:
app.post('/api/generate', async (req, res) => {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY
    },
    body: JSON.stringify(req.body)
  });
  
  const data = await response.json();
  res.json(data);
});
```

**Option B: Direct Browser Calls** (Development Only)
- Modify the `callClaudeAPI` function to include your API key in headers
- ⚠️ Never expose API keys in production frontends

---

## 💬 Usage Examples

### Example 1: Simple AWS Web Application

**User Input:**
```
Create a scalable AWS web application with an application load balancer, 
auto-scaling group of EC2 instances running a web server, and a PostgreSQL RDS database. 
The infrastructure should be deployable to multiple environments.
```

**Generated Architecture:**
- VPC with public and private subnets
- Application Load Balancer in public subnets
- Auto Scaling Group with launch template in private subnets
- RDS PostgreSQL instance in private subnets
- Security groups for network isolation
- IAM roles for EC2 instances

**Generated Files:**
- `main.tf` - All resource definitions
- `variables.tf` - Input variables for customization
- `outputs.tf` - Output values (ALB DNS, RDS endpoint)
- `terraform.tfvars` - Default variable values
- `backend.tf` - S3 + DynamoDB state management

---

### Example 2: Multi-Cloud Architecture

**User Input:**
```
I need a highly available application deployed across AWS, Azure, and GCP. 
Each cloud should have its own VPC/VNet, load balancer, and Kubernetes cluster. 
Include monitoring with CloudWatch, Azure Monitor, and Cloud Logging.
```

**Generated Architecture:**
- AWS: EKS cluster with ALB, RDS, and CloudWatch
- Azure: AKS cluster with Application Gateway, Azure Database, and Azure Monitor
- GCP: GKE cluster with Cloud Load Balancer, Cloud SQL, and Cloud Logging
- Cross-cloud networking and data replication considerations
- Cost optimization strategies per provider

---

### Example 3: Serverless Application

**User Input:**
```
Build a serverless API backend using AWS Lambda with API Gateway, 
DynamoDB for storage, and SQS for async processing. 
Add CloudFront for API caching and S3 for static assets.
```

**Generated Architecture:**
- API Gateway with Lambda integration
- DynamoDB with appropriate indexes and TTL
- SQS queues for async job processing
- Lambda functions for async workers
- S3 bucket for static assets
- CloudFront distribution for caching
- IAM roles with least privilege principles

---

### Example 4: Cost-Optimized Development Environment

**User Input:**
```
Create a cost-optimized development environment on AWS with 
spot instances for development, a single RDS instance for testing, 
and S3 for artifact storage. Use smaller instance types and 
implement automatic shutdown during off-hours.
```

**Generated Architecture:**
- Auto Scaling Group with spot instances
- EventBridge rules for scheduled shutdown
- t3.micro RDS instance (burstable)
- S3 with lifecycle policies for old artifacts
- CloudWatch for cost monitoring
- Detailed cost allocation tags

---

## 🏗️ Generated Terraform Structure

### main.tf - Core Infrastructure

```hcl
# Provider and version constraints
terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

# Provider configuration with default tags
provider "aws" {
  region = var.region
  
  default_tags {
    tags = var.tags
  }
}

# VPC Setup
resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name = "${var.project_name}-vpc"
  }
}

# Public Subnets for ALB
resource "aws_subnet" "public" {
  count                   = length(var.availability_zones)
  vpc_id                  = aws_vpc.main.id
  cidr_block              = "10.0.${count.index + 1}.0/24"
  availability_zone       = var.availability_zones[count.index]
  map_public_ip_on_launch = true

  tags = {
    Name = "${var.project_name}-public-subnet-${count.index + 1}"
  }
}

# Private Subnets for EC2/RDS
resource "aws_subnet" "private" {
  count             = length(var.availability_zones)
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.${count.index + 101}.0/24"
  availability_zone = var.availability_zones[count.index]

  tags = {
    Name = "${var.project_name}-private-subnet-${count.index + 1}"
  }
}

# NAT Gateway for private subnet internet access
resource "aws_eip" "nat" {
  count  = length(var.availability_zones)
  domain = "vpc"

  depends_on = [aws_internet_gateway.main]

  tags = {
    Name = "${var.project_name}-eip-${count.index + 1}"
  }
}

resource "aws_nat_gateway" "main" {
  count         = length(var.availability_zones)
  subnet_id     = aws_subnet.public[count.index].id
  allocation_id = aws_eip.nat[count.index].id

  tags = {
    Name = "${var.project_name}-nat-${count.index + 1}"
  }

  depends_on = [aws_internet_gateway.main]
}

# Application Load Balancer
resource "aws_lb" "main" {
  name               = "${var.project_name}-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = aws_subnet.public[*].id

  enable_deletion_protection = var.environment == "prod" ? true : false

  tags = {
    Name = "${var.project_name}-alb"
  }
}

# Auto Scaling Group
resource "aws_autoscaling_group" "main" {
  name                = "${var.project_name}-asg"
  vpc_zone_identifier = aws_subnet.private[*].id
  target_group_arns   = [aws_lb_target_group.main.arn]
  health_check_type   = "ELB"
  health_check_grace_period = 300
  
  min_size         = var.environment == "prod" ? 2 : 1
  max_size         = var.environment == "prod" ? 6 : 2
  desired_capacity = var.environment == "prod" ? 2 : 1

  launch_template {
    id      = aws_launch_template.main.id
    version = "$Latest"
  }

  tag {
    key                 = "Name"
    value               = "${var.project_name}-instance"
    propagate_at_launch = true
  }
}

# Security Groups
resource "aws_security_group" "alb" {
  name        = "${var.project_name}-alb-sg"
  description = "Security group for ALB"
  vpc_id      = aws_vpc.main.id

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.project_name}-alb-sg"
  }
}

# RDS Database
resource "aws_db_instance" "main" {
  identifier            = "${var.project_name}-db"
  engine                = var.rds_engine
  engine_version        = var.rds_engine == "postgres" ? "15.4" : "8.0.35"
  instance_class        = "db.t3.micro"
  allocated_storage     = 20
  storage_encrypted     = true
  
  db_name              = "appdb"
  username             = "admin"
  password             = random_password.db_password.result
  
  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [aws_security_group.rds.id]
  
  skip_final_snapshot       = var.environment != "prod"
  final_snapshot_identifier = "${var.project_name}-final-${formatdate("YYYY-MM-DD-hhmm", timestamp())}"
  
  backup_retention_period = var.environment == "prod" ? 30 : 7
  backup_window          = "03:00-04:00"
  maintenance_window     = "mon:04:00-mon:05:00"
  
  multi_az = var.environment == "prod" ? true : false

  tags = {
    Name = "${var.project_name}-db"
  }
}

# RDS Security Group
resource "aws_security_group" "rds" {
  name        = "${var.project_name}-rds-sg"
  description = "Security group for RDS"
  vpc_id      = aws_vpc.main.id

  ingress {
    from_port       = var.rds_engine == "postgres" ? 5432 : 3306
    to_port         = var.rds_engine == "postgres" ? 5432 : 3306
    protocol        = "tcp"
    security_groups = [aws_security_group.ec2.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.project_name}-rds-sg"
  }
}

# Generate random password for RDS
resource "random_password" "db_password" {
  length  = 32
  special = true
}
```

### variables.tf - Input Variables

```hcl
variable "environment" {
  description = "Environment name (dev, staging, prod)"
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "Environment must be dev, staging, or prod."
  }
}

variable "project_name" {
  description = "Project name for resource naming and identification"
  type        = string
  
  validation {
    condition     = length(var.project_name) > 0 && length(var.project_name) < 32
    error_message = "Project name must be between 1 and 31 characters."
  }
}

variable "region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "availability_zones" {
  description = "Availability zones for multi-AZ deployment"
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b"]
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.micro"
  
  validation {
    condition = contains([
      "t3.micro", "t3.small", "t3.medium", "t3.large",
      "m5.large", "m5.xlarge", "c5.large", "c5.xlarge"
    ], var.instance_type)
    error_message = "Instance type must be from approved list."
  }
}

variable "rds_engine" {
  description = "RDS database engine"
  type        = string
  default     = "postgres"
  
  validation {
    condition     = contains(["mysql", "postgres", "mariadb"], var.rds_engine)
    error_message = "RDS engine must be mysql, postgres, or mariadb."
  }
}

variable "tags" {
  description = "Common tags for all resources"
  type        = map(string)
  default = {
    Project     = "terraform-managed"
    ManagedBy   = "Terraform"
    CreatedAt   = "2024"
  }
}
```

### outputs.tf - Output Values

```hcl
output "alb_dns_name" {
  description = "DNS name of the load balancer"
  value       = aws_lb.main.dns_name
}

output "rds_endpoint" {
  description = "RDS instance endpoint"
  value       = aws_db_instance.main.endpoint
  sensitive   = true
}

output "rds_port" {
  description = "RDS instance port"
  value       = aws_db_instance.main.port
}

output "asg_name" {
  description = "Name of the Auto Scaling Group"
  value       = aws_autoscaling_group.main.name
}

output "vpc_id" {
  description = "VPC ID"
  value       = aws_vpc.main.id
}
```

### backend.tf - State Management

```hcl
terraform {
  backend "s3" {
    bucket         = "terraform-state-my-project"
    key            = "dev/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "terraform-locks"
  }

  required_version = ">= 1.0"
  
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.0"
    }
  }
}
```

---

## ✅ Best Practices Implemented

### 1. Security Best Practices

✅ **Principle of Least Privilege**
- Security groups restrict traffic to necessary ports only
- IAM roles grant minimal required permissions
- No hardcoded credentials (uses variables and AWS secrets)

✅ **Network Isolation**
- Private subnets for databases and application servers
- Public subnets only for load balancers
- NAT Gateways for private subnet internet access

✅ **Encryption**
- RDS encryption enabled
- S3 server-side encryption
- TLS/HTTPS for data in transit

✅ **Secrets Management**
- RDS passwords generated by Terraform
- Secrets not stored in version control
- Use AWS Secrets Manager for production

### 2. Scalability & High Availability

✅ **Multi-AZ Deployment**
- Resources spread across multiple availability zones
- Auto Scaling Group for automatic scaling
- Load Balancer for traffic distribution

✅ **Database Redundancy**
- Multi-AZ RDS for automatic failover
- Automated backups with retention periods
- Read replicas support for read scaling

✅ **Stateless Application Design**
- Load balancer distributes traffic evenly
- Auto Scaling adds/removes instances based on demand
- No local state storage on instances

### 3. Cost Optimization

✅ **Right-Sizing**
- t3 burstable instances for variable workloads
- Development environments use smaller instances
- Spot instances for non-critical workloads

✅ **Resource Lifecycle**
- Automatic snapshot cleanup
- EBS volume cleanup
- S3 lifecycle policies for log retention

✅ **Reserved Instances**
- Development environments use on-demand (lower commitment)
- Production can use reserved instances for 30-70% savings

### 4. Operational Excellence

✅ **Infrastructure as Code**
- All infrastructure version controlled
- Reproducible deployments
- Easy environment parity

✅ **Monitoring & Logging**
- CloudWatch alarms for key metrics
- Application Load Balancer access logs
- RDS performance insights enabled

✅ **Change Management**
- Terraform plan before apply
- State locking with DynamoDB
- Automated backups before changes

---

## 🎯 Conversation Patterns for Better Results

### Pattern 1: Progressive Refinement

```
User: Create an AWS web app
Assistant: Generates basic architecture with ALB, ASG, RDS

User: Add Redis caching to the web servers
Assistant: Updates architecture with ElastiCache cluster and security rules

User: Make it multi-region
Assistant: Adds Route53, replicates infrastructure across regions

User: Optimize for cost in dev environment
Assistant: Changes to smaller instances, removes multi-AZ for dev only
```

### Pattern 2: Specific Service Requests

```
User: I need DynamoDB with global tables for multi-region replication
Assistant: Generates DynamoDB table with global secondary indexes and TTL

User: Add a Lambda function to process SQS messages
Assistant: Creates Lambda, SQS queue, and necessary IAM roles

User: Set up VPC endpoints for S3 and DynamoDB
Assistant: Adds VPC endpoints to avoid internet gateway traffic
```

### Pattern 3: Complex Requirements

```
User: Create a microservices infrastructure with EKS, separate databases 
      per service, CI/CD pipeline, monitoring stack, and auto-scaling policies
Assistant: Generates complete setup with:
- EKS cluster configuration
- RDS instances for each microservice
- CodePipeline configuration
- CloudWatch and container insights
- Cluster autoscaler setup
- Network policies and service mesh considerations
```

---

## 🔄 Iterative Development Workflow

### 1. Initial Generation
```bash
# User describes requirements
→ AI generates terraform code
→ Review and understand the generated architecture
```

### 2. Refinement Loop
```bash
# Ask AI to modify specific components
"Add CloudFront CDN"
"Change database engine to MySQL"
"Add failover to secondary region"

# Each request regenerates complete code
```

### 3. Validation & Export
```bash
# Review generated Terraform
# Check syntax validation status
# Download project files
# Test with terraform plan/apply
```

### 4. CI/CD Integration
```bash
# Use generated code in version control
# Add Terraform Cloud/Enterprise backend
# Set up automated plan/apply pipeline
```

---

## 🚀 Deployment Instructions

### Step 1: Prepare Generated Terraform

```bash
# Create project directory
mkdir my-infrastructure
cd my-infrastructure

# Copy generated files
# - main.tf
# - variables.tf
# - outputs.tf
# - backend.tf
# - terraform.tfvars
```

### Step 2: Create S3 Backend (Optional but Recommended)

```bash
# Create S3 bucket and DynamoDB table for state management
aws s3api create-bucket --bucket terraform-state-my-project --region us-east-1
aws dynamodb create-table \
  --table-name terraform-locks \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5
```

### Step 3: Initialize Terraform

```bash
terraform init
```

### Step 4: Plan Deployment

```bash
# Review changes before applying
terraform plan -out=tfplan

# Check the output for expected resources
```

### Step 5: Apply Configuration

```bash
# Apply the planned changes
terraform apply tfplan

# Output values will be displayed
```

### Step 6: Verify Deployment

```bash
# Check deployed resources
aws ec2 describe-instances
aws rds describe-db-instances
aws elbv2 describe-load-balancers

# Test application access
curl http://<ALB-DNS-Name>
```

---

## 🛠️ Advanced Customization

### Adding Custom Modules

```hcl
# Create modules/vpc/main.tf for reusable VPC component
module "vpc" {
  source = "./modules/vpc"
  
  project_name       = var.project_name
  vpc_cidr           = "10.0.0.0/16"
  availability_zones = var.availability_zones
  
  tags = var.tags
}
```

### Environment-Specific Configurations

```bash
# Create separate tfvars files
terraform.dev.tfvars
terraform.staging.tfvars
terraform.prod.tfvars

# Deploy to specific environment
terraform apply -var-file=terraform.prod.tfvars
```

### Adding Monitoring & Alerts

```hcl
# CloudWatch Alarms for production
resource "aws_cloudwatch_metric_alarm" "high_cpu" {
  alarm_name          = "${var.project_name}-high-cpu"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "CPUUtilization"
  namespace           = "AWS/EC2"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  alarm_actions       = [aws_sns_topic.alerts.arn]
}
```

---

## 📊 Validation Checklist

Before deploying generated Terraform, verify:

- [ ] Syntax is valid (no unbalanced braces)
- [ ] All required variables are defined
- [ ] Outputs are meaningful and useful
- [ ] Security groups restrict traffic appropriately
- [ ] Backup and recovery policies are in place
- [ ] Resource naming follows conventions
- [ ] Tags are applied consistently
- [ ] Cost optimization strategies are implemented
- [ ] Multi-AZ setup for production workloads
- [ ] Encryption is enabled where needed

---

## 🐛 Troubleshooting

### Issue: API Rate Limiting
**Solution:** Implement request batching and caching
```javascript
const cache = {};
const callClaudeAPI = async (prompt) => {
  const key = hash(prompt);
  if (cache[key]) return cache[key];
  // ... API call
  cache[key] = result;
  return result;
};
```

### Issue: Large Infrastructure Generation Hangs
**Solution:** Break down complex requests into smaller steps
```
Instead of: "Create entire multi-cloud infrastructure"
Try: "Create AWS infrastructure first"
Then: "Add Azure components"
Then: "Set up cross-cloud networking"
```

### Issue: Generated Code Syntax Errors
**Solution:** Request regeneration with more specific context
```
"Fix the RDS security group rules - they're missing the EC2 security group reference"
"Ensure all ALB listener rules have target groups defined"
```

---

## 📚 Additional Resources

- **Terraform Documentation**: https://www.terraform.io/docs
- **AWS Best Practices**: https://docs.aws.amazon.com/whitepapers/
- **Terraform Registry**: https://registry.terraform.io/
- **HashiCorp Learning**: https://learn.hashicorp.com/terraform
- **Cloud Cost Optimization**: https://aws.amazon.com/blogs/cost-management/

---

## 💡 Pro Tips

1. **Start Simple, Then Expand** - Generate basic infrastructure first, then ask for additions
2. **Use Environment Variables** - Keep sensitive data in environment files, not code
3. **Version Your Terraform** - Use git to track infrastructure changes
4. **Implement State Locking** - Use S3 + DynamoDB backend to prevent concurrent modifications
5. **Regular Backups** - Enable automated snapshots for databases
6. **Monitoring First** - Deploy monitoring before applications
7. **Document Assumptions** - Add comments to terraform files explaining design decisions
8. **Test in Dev First** - Always deploy to development environment first
9. **Use terraform fmt** - Format code for consistency
10. **Enable Audit Logging** - Use CloudTrail to track all API calls

---

## 🤝 Contributing & Feedback

To improve the Terraform Generator:
1. Test with complex infrastructure scenarios
2. Report syntax errors or validation issues
3. Suggest best practices to add
4. Share successful deployment patterns
5. Provide feedback on generated code quality

---

*Last Updated: 2024*
*Version: 1.0*
*Supported Cloud Providers: AWS, Azure, GCP*
