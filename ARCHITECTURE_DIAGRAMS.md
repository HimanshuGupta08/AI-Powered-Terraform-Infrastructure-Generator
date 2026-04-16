# System Architecture & Visual Flows

## 🏗️ Application Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    TERRAFORM INFRASTRUCTURE GENERATOR            │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                           USER INTERFACE                          │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  React Application (terraform-generator.jsx)               │  │
│  │  • Chat Interface for natural language input               │  │
│  │  • Code Editor with syntax highlighting                   │  │
│  │  • Architecture Visualization Dashboard                   │  │
│  │  • Real-time Validation Status                            │  │
│  │  • Export/Download Functionality                          │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────┬───────────────────────────────────────┘
                           │
                           │ HTTPS API Call
                           │ {userMessage, conversationHistory}
                           ↓
┌──────────────────────────────────────────────────────────────────┐
│                      BACKEND API SERVER                          │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Node.js/Express Application                              │  │
│  │  • Request Rate Limiting & Validation                     │  │
│  │  • Conversation History Management                        │  │
│  │  • Security: API Key Protection                           │  │
│  │  • Error Handling & Logging                               │  │
│  │  • Response Formatting & Validation                       │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────┬───────────────────────────────────────┘
                           │
                           │ API Call with System Prompt
                           │ Including Infrastructure Guidelines
                           ↓
┌──────────────────────────────────────────────────────────────────┐
│                    CLAUDE API (Anthropic)                        │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Model: claude-sonnet-4-20250514                           │  │
│  │  Max Tokens: 4000                                          │  │
│  │                                                             │  │
│  │  System Prompt Includes:                                   │  │
│  │  • Infrastructure Architecture Knowledge                  │  │
│  │  • Terraform Best Practices                                │  │
│  │  • Security Guidelines                                     │  │
│  │  • Cost Optimization Strategies                            │  │
│  │  • Multi-Cloud Provider Support                            │  │
│  │  • Response Format Specifications                          │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────┬───────────────────────────────────────┘
                           │
                           │ AI-Generated Response
                           │ Text + Terraform Code Block
                           ↓
┌──────────────────────────────────────────────────────────────────┐
│                    RESPONSE PROCESSING                           │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  1. Extract Terraform Code Block                           │  │
│  │     ├─ Regex match for ```hcl...``` block                 │  │
│  │     └─ Parse main.tf content                               │  │
│  │                                                             │  │
│  │  2. Validate Syntax                                         │  │
│  │     ├─ Check brace matching                                │  │
│  │     ├─ Verify quote pairing                                │  │
│  │     ├─ Count resources                                     │  │
│  │     └─ Check for required blocks                           │  │
│  │                                                             │  │
│  │  3. Extract Components                                      │  │
│  │     ├─ Analyze text for service mentions                  │  │
│  │     ├─ Create component list                               │  │
│  │     └─ Map to architecture diagram                         │  │
│  │                                                             │  │
│  │  4. Generate Supporting Files                              │  │
│  │     ├─ variables.tf from infrastructure                    │  │
│  │     ├─ outputs.tf from resource types                      │  │
│  │     ├─ terraform.tfvars with defaults                      │  │
│  │     └─ backend.tf for state management                     │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────┬───────────────────────────────────────┘
                           │
                           │ Processed Result
                           │ {code, validation, components, files}
                           ↓
┌──────────────────────────────────────────────────────────────────┐
│                    FRONTEND DISPLAY                              │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Chat Message Display                                      │  │
│  │  ├─ Assistant response rendered in chat                    │  │
│  │  └─ Explanation and recommendations shown                  │  │
│  │                                                             │  │
│  │  Code Panel                                                 │  │
│  │  ├─ Syntax-highlighted Terraform code                      │  │
│  │  ├─ Copy to clipboard button                               │  │
│  │  └─ Download project button                                │  │
│  │                                                             │  │
│  │  Architecture Panel                                         │  │
│  │  ├─ Cloud provider badge                                   │  │
│  │  ├─ Component tags                                         │  │
│  │  ├─ Validation status (✓ or ✗)                             │  │
│  │  └─ Issues list (if any)                                   │  │
│  │                                                             │  │
│  │  Files Panel                                                │  │
│  │  ├─ main.tf (X lines)                                      │  │
│  │  ├─ variables.tf (X lines)                                 │  │
│  │  ├─ outputs.tf (X lines)                                   │  │
│  │  └─ [other files]                                          │  │
│  └────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  User Downloads/Exports Project Files                           │
│  ├─ main.tf (Core infrastructure)                              │
│  ├─ variables.tf (Input parameters)                            │
│  ├─ outputs.tf (Output values)                                 │
│  ├─ terraform.tfvars (Variable values)                         │
│  └─ backend.tf (State management)                              │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  User Deploys with Terraform                                    │
│  $ terraform init                                               │
│  $ terraform plan                                               │
│  $ terraform apply                                              │
│  ↓                                                               │
│  Infrastructure Created in AWS/Azure/GCP                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Conversation Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER CONVERSATION FLOW                       │
└─────────────────────────────────────────────────────────────────┘

START: Welcome Message from Assistant

LOOP:
  ├─ User Input
  │  └─ Describes infrastructure requirement
  │
  ├─ Send to Claude API
  │  ├─ Include full conversation history
  │  ├─ Include system prompt with guidelines
  │  └─ Await response
  │
  ├─ Process Claude Response
  │  ├─ Extract Terraform code block
  │  ├─ Validate syntax and structure
  │  ├─ Generate supporting files
  │  ├─ Extract components mentioned
  │  └─ Prepare validation report
  │
  ├─ Display Results
  │  ├─ Show message in chat
  │  ├─ Display Terraform code
  │  ├─ Show architecture diagram
  │  ├─ List generated files
  │  └─ Display validation status
  │
  ├─ User Reviews
  │  ├─ Reads explanation
  │  ├─ Reviews generated code
  │  ├─ Checks validation status
  │  └─ Decides next action
  │
  ├─ User Options:
  │  ├─ Ask for modifications
  │  │  └─ "Add Redis caching"
  │  │
  │  ├─ Request improvements
  │  │  └─ "Optimize for cost"
  │  │
  │  ├─ Export/Download
  │  │  └─ Copy code or download files
  │  │
  │  └─ Continue with new request
  │     └─ "Create Lambda function"
  │
  └─ REPEAT or EXIT
```

---

## 📊 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         DATA FLOW                                │
└─────────────────────────────────────────────────────────────────┘

User Input
    │
    ├─ Validate Input
    │  └─ Check non-empty, reasonable length
    │
    ├─ Build Request
    │  ├─ Current message
    │  ├─ Full conversation history
    │  └─ System prompt
    │
    ├─ Call Claude API
    │  ├─ Send: {model, messages, max_tokens, system}
    │  └─ Receive: {content, usage, tokens}
    │
    ├─ Parse Response
    │  ├─ Extract text content
    │  ├─ Find Terraform code block
    │  └─ Parse remaining text
    │
    ├─ Validate Terraform
    │  ├─ Check HCL syntax
    │  │  ├─ Braces matched? ✓/✗
    │  │  ├─ Quotes matched? ✓/✗
    │  │  └─ Resources defined? ✓/✗
    │  │
    │  └─ Count components
    │     ├─ Resource count
    │     ├─ Variable count
    │     └─ Output count
    │
    ├─ Extract Components
    │  ├─ Parse message for service keywords
    │  ├─ Build component array
    │  └─ Deduplicate and sort
    │
    ├─ Generate Files
    │  ├─ main.tf (from code block)
    │  ├─ variables.tf (from infrastructure type)
    │  ├─ outputs.tf (from resources)
    │  ├─ terraform.tfvars (from defaults)
    │  └─ backend.tf (from provider)
    │
    ├─ Prepare Response
    │  ├─ Validation status
    │  ├─ Components list
    │  ├─ File structure
    │  └─ Metadata (tokens used, etc.)
    │
    ├─ Update Chat History
    │  ├─ Add user message
    │  └─ Add assistant response
    │
    └─ Display to User
       ├─ Chat panel: Message
       ├─ Code panel: Terraform code
       ├─ Architecture panel: Components & validation
       └─ Files panel: Generated files list
```

---

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                               │
└─────────────────────────────────────────────────────────────────┘

LAYER 1: Frontend Security
├─ No API keys exposed in code
├─ Input validation before sending
├─ HTTPS only for API calls
└─ CORS protection

LAYER 2: Network Security
├─ Backend API proxy
├─ Rate limiting (10 req/min per IP)
├─ Request body size limits
├─ CORS headers validation
└─ TLS/SSL encryption

LAYER 3: API Security
├─ API key managed on backend only
├─ Request logging and monitoring
├─ Error handling without information leakage
├─ Timeout protection
└─ Retry logic with exponential backoff

LAYER 4: Data Security
├─ Input sanitization
├─ Output validation
├─ No sensitive data in logs
├─ Session management
└─ CSRF protection (if applicable)

LAYER 5: Terraform Code Security
├─ Generated code includes security best practices
├─ Resource isolation (public/private subnets)
├─ Encryption configuration included
├─ IAM role with least privilege
└─ Security group restrictions

DEPLOYMENT Security
├─ Environment variables for secrets
├─ Docker image scanning
├─ Dependency vulnerability checking
├─ Regular security updates
└─ Access control lists
```

---

## 🚀 Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│               DEPLOYMENT ARCHITECTURES                           │
└─────────────────────────────────────────────────────────────────┘

OPTION 1: Local Development
┌──────────────────────────────────────┐
│    Your Machine                      │
├──────────────────────────────────────┤
│  Port 3000: React Frontend           │
│  Port 3001: Express Backend (optional)
│  Database: Browser localStorage      │
└──────────────────────────────────────┘

OPTION 2: Docker Compose (Recommended)
┌──────────────────────────────────────────────────────────┐
│           Docker Host                                    │
├──────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌──────────────────┐              │
│  │ Frontend        │  │ Backend          │              │
│  │ (React, 3000)   │→→│ (Express, 3001)  │              │
│  └─────────────────┘  └──────────────────┘              │
│         ↑                      ↓                         │
│  ┌──────────────────────────────────────┐               │
│  │      Nginx (Port 80, 443)            │               │
│  │  (Production routing & SSL)          │               │
│  └──────────────────────────────────────┘               │
└──────────────────────────────────────────────────────────┘

OPTION 3: Kubernetes Deployment
┌──────────────────────────────────────────────────────────┐
│              Kubernetes Cluster                          │
├──────────────────────────────────────────────────────────┤
│  ┌──────────────────┐   ┌──────────────────┐            │
│  │ Frontend Pod     │   │ Backend Pod      │            │
│  │ (ReplicaSet: 2)  │   │ (ReplicaSet: 2)  │            │
│  └──────────────────┘   └──────────────────┘            │
│         ↓                      ↓                         │
│  ┌────────────────────────────────────────┐             │
│  │      Service (Load Balancer)           │             │
│  │      Ingress (SSL/TLS)                 │             │
│  └────────────────────────────────────────┘             │
│                      ↓                                  │
│  ┌────────────────────────────────────────┐             │
│  │   PersistentVolume (Conversation logs) │             │
│  └────────────────────────────────────────┘             │
└──────────────────────────────────────────────────────────┘

OPTION 4: Serverless (AWS)
┌──────────────────────────────────────────────────────────┐
│                    AWS Services                          │
├──────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────┐               │
│  │ CloudFront (Frontend)                │               │
│  │ S3 (Static Assets)                   │               │
│  └──────────────────────────────────────┘               │
│         ↓                                               │
│  ┌──────────────────────────────────────┐               │
│  │ API Gateway                          │               │
│  │ (REST API Endpoint)                  │               │
│  └──────────────────────────────────────┘               │
│         ↓                                               │
│  ┌──────────────────────────────────────┐               │
│  │ Lambda (Backend Logic)                │               │
│  │ (Auto-scaling, Serverless)           │               │
│  └──────────────────────────────────────┘               │
│         ↓                                               │
│  ┌──────────────────────────────────────┐               │
│  │ DynamoDB (Conversation Storage)      │               │
│  │ (Fully Managed NoSQL)                │               │
│  └──────────────────────────────────────┘               │
└──────────────────────────────────────────────────────────┘
```

---

## 📈 Infrastructure Scaling

```
┌─────────────────────────────────────────────────────────────────┐
│                    SCALING STRATEGY                              │
└─────────────────────────────────────────────────────────────────┘

HORIZONTAL SCALING (Add More Instances)
┌────────────────────────────────────────────────────────────┐
│  Load Balancer                                             │
│    ├─→ Backend Pod 1                                       │
│    ├─→ Backend Pod 2                                       │
│    ├─→ Backend Pod 3  (added under load)                   │
│    └─→ Backend Pod 4  (added under load)                   │
└────────────────────────────────────────────────────────────┘

VERTICAL SCALING (Bigger Instances)
┌────────────────────────────────────────────────────────────┐
│  Backend Pod: 2 CPU, 4GB RAM → 4 CPU, 8GB RAM             │
└────────────────────────────────────────────────────────────┘

DATABASE SCALING
┌────────────────────────────────────────────────────────────┐
│  PostgreSQL Read Replicas                                  │
│  ├─ Primary (Write)                                        │
│  ├─ Replica 1 (Read)                                       │
│  └─ Replica 2 (Read)  (added for read-heavy workload)     │
└────────────────────────────────────────────────────────────┘

METRICS TRIGGERING SCALING
├─ CPU Utilization > 70% → Add instance
├─ Memory Usage > 80% → Add instance
├─ Request latency > 500ms → Add instance
├─ Queue depth > threshold → Add instances
└─ API rate limit approaching → Add capacity
```

---

## 🔍 Request/Response Cycle

```
┌─────────────────────────────────────────────────────────────────┐
│                  DETAILED REQUEST CYCLE                          │
└─────────────────────────────────────────────────────────────────┘

TIME: T0 - User submits request
├─ Message: "Create AWS web app with load balancer and database"
├─ Action: Click "Send" button
└─ State: Input box cleared, loading indicator shown

TIME: T1 - Frontend processes input (10ms)
├─ Validate input (non-empty, reasonable length)
├─ Prepare request payload
├─ Serialize conversation history
└─ Append system prompt

TIME: T2 - Request sent to backend (50ms roundtrip)
├─ HTTP POST to /api/generate-terraform
├─ Headers: Content-Type: application/json
├─ Body: {messages: [...], userMessage: "..."}
└─ Response: 200 OK received

TIME: T3 - Backend processes request (100ms)
├─ Rate limit check: Pass ✓
├─ Input validation: Pass ✓
├─ Prepare API call
├─ Build conversation history
└─ Create system prompt

TIME: T4 - Call Claude API (2-5 seconds)
├─ Send: POST to https://api.anthropic.com/v1/messages
├─ Include: model, messages, max_tokens, system prompt
├─ Wait for: AI processing and token generation
└─ Receive: Complete response

TIME: T5 - Parse Claude response (100ms)
├─ Extract text content
├─ Find Terraform code block (regex)
├─ Extract main.tf code
├─ Extract explanation text
└─ Validate extracted code

TIME: T6 - Validate Terraform syntax (50ms)
├─ Check brace matching: { = } ✓
├─ Check quote matching: " = " ✓
├─ Count resources: 8 resources ✓
├─ Check for provider: Found ✓
└─ Result: Valid ✓

TIME: T7 - Extract components (30ms)
├─ Scan text for AWS service patterns
├─ Found: VPC, ALB, Auto Scaling, RDS, Security Groups
├─ Build component array
└─ Result: ["VPC", "ALB", "Auto Scaling", "RDS"]

TIME: T8 - Generate supporting files (50ms)
├─ main.tf: Use provided code
├─ variables.tf: Generate from resource types
├─ outputs.tf: Generate from resource types
├─ terraform.tfvars: Generate with defaults
└─ backend.tf: Generate for AWS

TIME: T9 - Prepare response (20ms)
├─ Compile all data
├─ Calculate metadata
├─ Format for frontend
└─ Return JSON response

TIME: T10 - Frontend receives response (50ms)
├─ Status: 200 OK
├─ Payload size: ~50KB
├─ Parse JSON response
├─ Extract: terraformCode, validation, components, files

TIME: T11 - Update UI state (20ms)
├─ Add assistant message to chat
├─ Set Terraform code
├─ Set validation status
├─ Set architecture components
├─ Set project files list

TIME: T12 - Render updates (50ms)
├─ Animate message into chat
├─ Display code in editor
├─ Show validation checkmarks
├─ Display component tags
└─ List generated files

TOTAL LATENCY: ~3-5 seconds end-to-end

User sees:
✓ Message in chat
✓ Terraform code in code panel
✓ Architecture diagram with components
✓ Validation status: "Valid (8 Resources)"
✓ Files list: main.tf, variables.tf, outputs.tf, etc.
✓ Copy and Download buttons available
```

---

## 📊 Component Interaction Matrix

```
┌─────────────────────────────────────────────────────────────────┐
│          COMPONENT INTERACTION MATRIX                            │
└─────────────────────────────────────────────────────────────────┘

                React    Express   Claude    Terraform   AWS/Azure
                Frontend Backend   API       Validator   Resources
                ────────────────────────────────────────────────────
React          |   —      ✓        —         ✓          —
Frontend       |   
               |  
Express        |   ✓      —        ✓         ✓          —
Backend        |
               |
Claude         |   —      ✓        —         —          —
API            |
               |
Terraform      |   ✓      ✓        —         —          ✓
Validator      |
               |
AWS/Azure      |   —      —        —         ✓          —
Resources      |

DEPENDENCIES:
├─ React Frontend
│  ├─ Depends on: Express Backend (API calls)
│  └─ Depends on: Browser APIs (localStorage, etc.)
│
├─ Express Backend
│  ├─ Depends on: Claude API (Anthropic)
│  └─ Depends on: Node.js runtime
│
├─ Claude API
│  └─ Provides: AI-powered infrastructure analysis
│
├─ Terraform Validator
│  ├─ Uses: JavaScript/Regex for validation
│  └─ Provides: Syntax checking and component extraction
│
└─ AWS/Azure/GCP
   └─ Receives: Terraform configurations
```

---

## 🔐 Security Audit Flow

```
┌─────────────────────────────────────────────────────────────────┐
│               SECURITY AUDIT CHECKLIST                           │
└─────────────────────────────────────────────────────────────────┘

BEFORE DEPLOYMENT:
├─ Code Review
│  ├─ No hardcoded secrets ✓
│  ├─ No SQL injection vulnerabilities ✓
│  ├─ No XSS vulnerabilities ✓
│  └─ Error handling is secure ✓
│
├─ Dependency Audit
│  ├─ npm audit for vulnerabilities ✓
│  ├─ Check all versions are current ✓
│  └─ No supply chain attacks ✓
│
├─ Infrastructure Security
│  ├─ HTTPS/TLS enabled ✓
│  ├─ CORS properly configured ✓
│  ├─ Rate limiting enabled ✓
│  └─ API keys secured ✓
│
└─ Data Security
   ├─ No PII in logs ✓
   ├─ Encryption in transit ✓
   └─ Secure session handling ✓

DURING OPERATION:
├─ Monitoring
│  ├─ Security logs analyzed ✓
│  ├─ Anomalies detected ✓
│  ├─ API quota monitoring ✓
│  └─ Error rate tracking ✓
│
├─ Incident Response
│  ├─ Alert system in place ✓
│  ├─ On-call rotation ready ✓
│  ├─ Escalation procedures defined ✓
│  └─ Rollback plan documented ✓
│
└─ Compliance
   ├─ GDPR compliance (if EU users) ✓
   ├─ Data retention policies ✓
   ├─ User consent management ✓
   └─ Audit logging enabled ✓
```

---

## 📊 Performance Optimization

```
OPTIMIZATION LAYERS:

Frontend Optimizations:
├─ Code splitting & lazy loading
├─ Minification & compression
├─ Caching strategies (service workers)
├─ Image optimization
└─ CSS-in-JS optimization

Backend Optimizations:
├─ Request batching
├─ Response caching
├─ Database connection pooling
├─ Rate limiting to prevent abuse
└─ Graceful degradation

API Call Optimization:
├─ Streaming responses (if available)
├─ Compression (gzip)
├─ Request deduplication
├─ Timeout configuration
└─ Retry with exponential backoff

Content Delivery:
├─ CDN for static assets
├─ HTTP/2 or HTTP/3
├─ Gzip compression
├─ Cache headers (Cache-Control)
└─ Lazy loading of non-critical resources
```

This document provides a comprehensive visual and textual representation of the system architecture and flows.
