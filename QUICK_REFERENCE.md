# 🚀 Quick Reference Guide

## Installation Commands

### Quick Start (Development)
```bash
# Clone or download the project
git clone <repo> && cd terraform-generator

# Install dependencies
npm install

# Start development server
npm start

# Open browser
open http://localhost:3000
```

### Docker Quick Start (Recommended)
```bash
# Build and run with Docker Compose
docker-compose up --build

# Services available at:
# Frontend: http://localhost:3000
# Backend: http://localhost:3001
# Nginx: http://localhost:80 (production mode)

# Stop services
docker-compose down
```

### Production Deploy
```bash
# Set environment variables
export ANTHROPIC_API_KEY=sk-ant-...
export NODE_ENV=production
export CORS_ORIGIN=https://your-domain.com

# Build Docker images
docker build -t terraform-gen-backend ./backend
docker build -t terraform-gen-frontend ./frontend

# Run with Docker Compose
docker-compose -f docker-compose.prod.yml up -d

# Check logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

---

## Terraform Commands (After Generation)

### Initialize Terraform
```bash
# Download required providers
terraform init

# Validate configuration
terraform validate

# Format code
terraform fmt -recursive
```

### Planning & Deployment
```bash
# Dry run - see what will be created
terraform plan -out=tfplan

# Apply changes
terraform apply tfplan

# Destroy infrastructure
terraform destroy
```

### State Management
```bash
# List all resources
terraform state list

# Show specific resource
terraform state show aws_vpc.main

# Remove resource from state
terraform state rm aws_instance.example
```

### Debugging
```bash
# Enable debug logging
TF_LOG=DEBUG terraform plan

# List all outputs
terraform output

# Show specific output
terraform output alb_dns_name
```

---

## Example Prompts & Expected Outputs

### Prompt 1: Simple Web Server
```
Input:
"Create a simple AWS web application with an EC2 instance running 
a web server behind an application load balancer"

Expected Output:
✓ VPC with public subnets
✓ Application Load Balancer
✓ Auto Scaling Group with launch template
✓ Security group for HTTP/HTTPS
✓ EC2 IAM role
✓ CloudWatch alarms
✓ 3-4 resource blocks
✓ Validation: ✓ Valid (4 Resources)
```

### Prompt 2: Microservices Architecture
```
Input:
"Set up an EKS cluster on AWS with 3 worker nodes, integrate with 
RDS Aurora MySQL, use ElastiCache for Redis caching, and add monitoring 
with CloudWatch"

Expected Output:
✓ EKS cluster with worker node group
✓ VPC with private subnets
✓ RDS Aurora MySQL instance
✓ ElastiCache Redis cluster
✓ EKS cluster security groups
✓ CloudWatch log groups
✓ IAM roles for nodes and services
✓ 8-12 resource blocks
✓ Validation: ✓ Valid (12 Resources)
```

### Prompt 3: Cost-Optimized Development
```
Input:
"Create a minimal cost development environment on AWS with a 
single t3.micro instance, RDS db.t3.micro PostgreSQL, S3 for 
artifacts, and schedule shutdown at nights"

Expected Output:
✓ Minimal VPC setup
✓ t3.micro instance
✓ db.t3.micro RDS
✓ S3 bucket
✓ EventBridge rule for shutdown
✓ CloudWatch event rule
✓ Simplified security groups
✓ 5-7 resource blocks
✓ Validation: ✓ Valid (6 Resources)
```

### Prompt 4: Multi-Region High Availability
```
Input:
"Create a highly available web application across us-east-1 and 
us-west-2 with Route53 failover, multi-region RDS with read replicas, 
and CloudFront distribution"

Expected Output:
✓ Route53 health checks and failover
✓ VPC in both regions
✓ ALB in each region
✓ RDS primary/replica setup
✓ CloudFront distribution
✓ Replication configuration
✓ 15+ resource blocks
✓ Validation: ✓ Valid (18 Resources)
```

### Prompt 5: Serverless API
```
Input:
"Build a serverless API using Lambda, API Gateway, DynamoDB, 
SQS for async processing, and CloudFront for caching. Include S3 
for static assets"

Expected Output:
✓ API Gateway REST API
✓ Lambda function
✓ DynamoDB table
✓ SQS queue
✓ Lambda execution role
✓ CloudFront distribution
✓ S3 bucket
✓ 8-10 resource blocks
✓ Validation: ✓ Valid (9 Resources)
```

---

## Common Prompts Library

### Cloud Setup Patterns

**AWS**
```
"AWS web app with ALB and RDS"
"EKS cluster with auto-scaling"
"Lambda API with DynamoDB"
"Multi-region failover setup"
"CI/CD pipeline with CodePipeline"
"Data lake with S3 and Glue"
"Real-time streaming with Kinesis"
```

**Azure**
```
"Azure App Service with SQL Database"
"AKS cluster with Container Registry"
"Azure Functions with Cosmos DB"
"API Management with Service Bus"
"Data warehouse with Azure Synapse"
"Spring Cloud microservices"
```

**GCP**
```
"GCP Compute Engine with Load Balancer"
"GKE cluster with Anthos"
"Cloud Functions with Firestore"
"Cloud Run microservices"
"BigQuery data warehouse"
"Dataflow streaming pipeline"
```

### Modification Patterns

**Add Components**
```
"Add Redis caching to the web servers"
"Add a Lambda function to process messages"
"Add CloudFront CDN for static content"
"Add RDS read replicas"
"Add auto-scaling policies"
```

**Change Environment**
```
"Optimize this for cost in development"
"Make this production-ready with high availability"
"Convert development setup to staging"
"Add disaster recovery to this architecture"
```

**Security Enhancements**
```
"Add VPC endpoints to avoid internet traffic"
"Add WAF rules to the load balancer"
"Implement encryption for data at rest"
"Add VPC Flow Logs for monitoring"
"Implement least privilege IAM"
```

**Performance Tuning**
```
"Optimize database performance"
"Add caching layer for frequently accessed data"
"Implement connection pooling"
"Add CDN for static assets"
"Optimize cost without sacrificing performance"
```

---

## Validation Reference

### ✅ Passing Validation
```
Valid infrastructure with:
- Balanced braces and quotes
- At least 1 resource defined
- Variables defined where needed
- Proper Terraform syntax
- No conflicting configurations
```

### ❌ Common Validation Issues

**Issue: Unbalanced Braces**
```
Error: Unbalanced braces detected (5 open, 4 close)
Fix: "Fix the missing closing brace in the RDS section"
```

**Issue: Unbalanced Quotes**
```
Error: Unbalanced quotes detected
Fix: "Fix the quoted strings in the security group rules"
```

**Issue: No Resources**
```
Warning: No resources defined
Fix: "Generate the actual resource definitions, not just comments"
```

**Issue: Missing Provider**
```
Warning: No provider or terraform block found
Fix: "Add AWS provider configuration to the code"
```

---

## Generated Files Breakdown

### main.tf (200-500 lines)
Contains all resource definitions:
```hcl
resource "aws_vpc" "main" { ... }
resource "aws_subnet" "public" { ... }
resource "aws_lb" "main" { ... }
resource "aws_autoscaling_group" "main" { ... }
resource "aws_db_instance" "main" { ... }
resource "aws_security_group" "alb" { ... }
resource "aws_security_group" "ec2" { ... }
resource "aws_security_group" "rds" { ... }
# ... more resources
```

### variables.tf (50-150 lines)
Input variable definitions:
```hcl
variable "environment" { ... }
variable "region" { ... }
variable "instance_type" { ... }
variable "project_name" { ... }
# ... more variables
```

### outputs.tf (30-80 lines)
Output values for reference:
```hcl
output "alb_dns_name" { ... }
output "rds_endpoint" { ... }
output "vpc_id" { ... }
# ... more outputs
```

### terraform.tfvars (20-40 lines)
Variable values:
```hcl
project_name = "my-project"
environment = "dev"
region = "us-east-1"
instance_type = "t3.micro"
```

### backend.tf (30-50 lines)
State management configuration:
```hcl
terraform {
  backend "s3" { ... }
  required_providers { ... }
}

provider "aws" { ... }
```

---

## Troubleshooting Quick Guide

### Issue: "API call failed"
**Cause:** API key missing or invalid  
**Solution:** 
```
# Development: Add API key to code
# Production: Use backend proxy (see ADVANCED_IMPLEMENTATION.md)
```

### Issue: "Rate limit exceeded"
**Cause:** Too many requests in short time  
**Solution:** Wait a minute before sending new request

### Issue: Generated code has syntax errors
**Cause:** Terraform syntax complex for this request  
**Solution:** 
```
"Fix the syntax errors in the security group configuration"
"Make sure all resource references are correct"
```

### Issue: Resources not recognized
**Cause:** Unusual or very new resource types  
**Solution:** Specify version or use simpler alternatives
```
"Use standard AWS resources instead of custom ones"
"Use t3 instances instead of newer instance types"
```

### Issue: Missing important resources
**Cause:** Incomplete infrastructure description  
**Solution:** Be more specific in your request
```
"Include RDS backup configuration"
"Add CloudWatch monitoring"
"Include security group for each component"
```

### Issue: Code generation takes too long
**Cause:** Very complex infrastructure request  
**Solution:** Break into smaller requests
```
# Instead of: "Create entire enterprise infrastructure"
# Try: 1. "Create VPC"
#      2. "Add application layer"
#      3. "Add database layer"
```

---

## Performance Tips

### For Faster Generation
1. ✅ Use simple, clear language
2. ✅ Specify cloud provider explicitly
3. ✅ Break complex requests into steps
4. ✅ Reuse previous configurations
5. ✅ Ask for incremental changes

### For Better Code Quality
1. ✅ Ask for specific best practices
2. ✅ Request explanations of decisions
3. ✅ Ask for security review
4. ✅ Request cost optimization suggestions
5. ✅ Ask for monitoring setup

---

## Best Practice Templates

### Prompt Template for Web App
```
Create an AWS web application with:
- VPC with public and private subnets in [REGION]
- Application Load Balancer in public subnets
- Auto Scaling Group of [INSTANCE_TYPE] instances in private subnets
- RDS [DATABASE] database in private subnets
- [OPTIONAL] ElastiCache for caching
Environment: [dev/staging/prod]
High availability: [yes/no]
```

### Prompt Template for Microservices
```
Create a microservices infrastructure on AWS with:
- EKS cluster with [NODE_COUNT] worker nodes
- RDS [DATABASE] for persistent data
- [OPTIONAL] ElastiCache for session data
- Load Balancer for traffic distribution
- Monitoring with CloudWatch
Auto-scaling: [yes/no]
Multi-AZ: [yes/no]
```

### Prompt Template for Serverless
```
Create a serverless API with:
- API Gateway for [REST/GraphQL] endpoints
- Lambda functions for business logic
- [DYNAMODB/RDS] for data persistence
- [SQS/SNS] for async processing
- S3 for static assets
- CloudFront for CDN
Authentication: [API Key/OAuth/Cognito]
```

---

## Environment Variables Reference

### Frontend (.env)
```bash
REACT_APP_API_URL=http://localhost:3001
REACT_APP_DEBUG=false
```

### Backend (.env)
```bash
ANTHROPIC_API_KEY=sk-ant-xxxxx
NODE_ENV=development
PORT=3001
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT=10
LOG_LEVEL=info
```

### Docker (.env)
```bash
ANTHROPIC_API_KEY=sk-ant-xxxxx
NODE_ENV=production
CORS_ORIGIN=https://your-domain.com
REACT_APP_API_URL=https://api.your-domain.com
```

---

## Useful Terraform Commands Cheatsheet

```bash
# Initialization
terraform init                          # Initialize working directory
terraform init -upgrade                # Upgrade providers

# Validation
terraform validate                      # Check syntax
terraform fmt                          # Format code
terraform fmt -recursive                # Format all files

# Planning
terraform plan                         # Show changes
terraform plan -out=tfplan             # Save plan to file
terraform plan -destroy                # Preview destroy

# Applying
terraform apply tfplan                 # Apply saved plan
terraform apply -auto-approve          # Auto approve (careful!)

# State Management
terraform state list                   # List resources
terraform state show <resource>        # Show resource details
terraform state rm <resource>          # Remove from state
terraform state backup                 # Backup state file

# Querying
terraform output                       # Show outputs
terraform output <name>                # Show specific output
terraform console                      # Interactive console

# Debugging
TF_LOG=DEBUG terraform plan             # Enable debug logging
TF_LOG_PATH=log.txt terraform apply    # Log to file

# Cleanup
terraform destroy                      # Remove all resources
terraform destroy -auto-approve        # Auto approve destroy
```

---

## Monitoring Generated Infrastructure

### AWS CloudWatch
```bash
# View logs
aws logs tail /aws/ec2/web-app --follow
aws logs tail /aws/rds/database --follow

# Check metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/EC2 \
  --metric-name CPUUtilization \
  --dimensions Name=InstanceId,Value=i-xxxxx \
  --start-time 2024-01-01T00:00:00Z \
  --end-time 2024-01-01T01:00:00Z \
  --period 300 \
  --statistics Average
```

### Azure Monitor
```bash
# View logs
az monitor log-analytics query \
  --workspace <workspace-id> \
  --analytics-query "AzureActivity | limit 10"

# Check metrics
az monitor metrics list \
  --resource-group <rg> \
  --resource-type Microsoft.Compute/virtualMachines \
  --resource <vm-name>
```

### GCP Cloud Logging
```bash
# View logs
gcloud logging read "resource.type=gce_instance" --limit 10

# Check metrics
gcloud monitoring metrics-descriptors list
```

---

## Cost Estimation Quick Reference

### AWS Monthly Costs (Baseline Estimates)

| Component | Size | Monthly Cost |
|-----------|------|--------------|
| t3.micro EC2 | per instance | $14 |
| db.t3.micro RDS | per instance | $39 |
| ALB | per hour | $16 |
| NAT Gateway | per GB | $32-100 |
| Data Transfer | per GB | $10-50 |
| **Total** | **Minimal Setup** | **~$110-150** |

### Cost Optimization Strategies
1. Use Spot Instances (70% cheaper)
2. Use Reserved Instances (30-70% cheaper)
3. Schedule resources (shutdown dev at night)
4. Use S3 Intelligent-Tiering (auto cost optimization)
5. Monitor and cleanup unused resources
6. Use Compute Savings Plans

---

## Support Resources

### Documentation
- README.md - Overview and quick start
- TERRAFORM_GENERATOR_GUIDE.md - Complete user guide
- ADVANCED_IMPLEMENTATION.md - Production deployment
- This file - Quick reference

### External Resources
- Terraform Registry: https://registry.terraform.io/
- Anthropic Claude: https://www.anthropic.com/claude
- AWS Terraform Provider: https://registry.terraform.io/providers/hashicorp/aws/latest
- Cloud Cost Calculator: https://calculator.aws/

### Getting Help
1. Check the troubleshooting guide (above)
2. Review example prompts
3. Read the documentation files
4. Test with simpler requests
5. Check Terraform syntax guide

---

**Version:** 1.0  
**Last Updated:** 2024  
**Status:** Production Ready ✅
