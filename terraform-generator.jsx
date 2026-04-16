import React, { useState, useRef, useEffect } from 'react';
import { Send, Download, Zap, Copy, Check, AlertCircle, Play, Code2, Layers, Eye } from 'lucide-react';

const TerraformGenerator = () => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'I\'m your Terraform infrastructure architect. Describe your cloud infrastructure needs in plain English, and I\'ll generate production-ready Terraform code. You can ask for AWS, Azure, GCP resources, and I\'ll handle best practices like modular design, security, and cost optimization.',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [terraformCode, setTerraformCode] = useState('');
  const [activeTab, setActiveTab] = useState('chat');
  const [copied, setCopied] = useState(false);
  const [validationStatus, setValidationStatus] = useState(null);
  const [infrastructure, setInfrastructure] = useState(null);
  const [projectFiles, setProjectFiles] = useState({});
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const validateTerraformSyntax = (code) => {
    const issues = [];
    
    // Check for required blocks
    if (!code.includes('resource')) {
      issues.push({ level: 'warning', message: 'No resources defined' });
    }
    
    // Check for proper HCL syntax
    const unbalancedBraces = (code.match(/{/g) || []).length !== (code.match(/}/g) || []).length;
    if (unbalancedBraces) {
      issues.push({ level: 'error', message: 'Unbalanced braces detected' });
    }
    
    // Check for proper resource syntax
    const resourcePattern = /resource\s+"[\w-]+"\s+"[\w-]+"\s*{/g;
    const validResources = (code.match(resourcePattern) || []).length > 0;
    
    // Check for variables
    const hasVariables = code.includes('variable');
    
    return {
      isValid: issues.filter(i => i.level === 'error').length === 0 && validResources,
      issues,
      hasVariables,
      resourceCount: (code.match(/resource\s+/g) || []).length
    };
  };

  const generateTerraformFiles = (mainCode, infrastructure) => {
    const files = {
      'main.tf': mainCode,
      'variables.tf': generateVariablesTf(infrastructure),
      'outputs.tf': generateOutputsTf(infrastructure),
      'terraform.tfvars': generateTfVars(infrastructure),
      'backend.tf': generateBackendTf(infrastructure)
    };
    
    return files;
  };

  const generateVariablesTf = (infra) => {
    let vars = `# Common Variables
variable "environment" {
  description = "Environment name (dev, staging, prod)"
  type        = string
  default     = "dev"
}

variable "project_name" {
  description = "Project name for resource naming"
  type        = string
}

variable "region" {
  description = "Cloud provider region"
  type        = string
  default     = "${infra.region || 'us-east-1'}"
}

variable "tags" {
  description = "Common tags for all resources"
  type        = map(string)
  default = {
    Project     = "terraform-managed"
    ManagedBy   = "Terraform"
  }
}
`;

    if (infra.provider === 'aws') {
      vars += `
variable "availability_zones" {
  description = "Availability zones for multi-AZ deployment"
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b"]
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.micro"
}

variable "enable_rds" {
  description = "Enable RDS database"
  type        = bool
  default     = true
}

variable "rds_engine" {
  description = "RDS engine type"
  type        = string
  default     = "postgres"
  validation {
    condition     = contains(["mysql", "postgres", "mariadb"], var.rds_engine)
    error_message = "RDS engine must be mysql, postgres, or mariadb."
  }
}`;
    }

    return vars;
  };

  const generateOutputsTf = (infra) => {
    let outputs = `# Infrastructure Outputs

output "environment" {
  description = "Deployed environment"
  value       = var.environment
}
`;

    if (infra.provider === 'aws') {
      outputs += `
output "load_balancer_dns" {
  description = "DNS name of load balancer"
  value       = aws_lb.main.dns_name
}

output "database_endpoint" {
  description = "RDS database endpoint"
  value       = try(aws_db_instance.main.endpoint, "")
}

output "asg_name" {
  description = "Auto Scaling Group name"
  value       = aws_autoscaling_group.main.name
}

output "security_group_id" {
  description = "Main security group ID"
  value       = aws_security_group.main.id
}`;
    }

    return outputs;
  };

  const generateTfVars = (infra) => {
    return `# Terraform Variables Values
project_name  = "${infra.name || 'my-project'}"
environment   = "dev"
region        = "${infra.region || 'us-east-1'}"
instance_type = "t3.micro"
`;
  };

  const generateBackendTf = (infra) => {
    if (infra.provider === 'aws') {
      return `# Terraform State Backend Configuration
terraform {
  backend "s3" {
    bucket         = "terraform-state-\${var.project_name}"
    key            = "terraform.tfstate"
    region         = "\${var.region}"
    encrypt        = true
    dynamodb_table = "terraform-locks"
  }
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.region
  
  default_tags {
    tags = var.tags
  }
}`;
    }
    return `# Configure backend and providers as needed`;
  };

  const callClaudeAPI = async (userMessage) => {
    try {
      const conversationHistory = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4000,
          system: `You are an expert infrastructure architect and Terraform specialist. Your role is to:
1. Understand cloud infrastructure requirements from natural language descriptions
2. Generate production-ready Terraform code following HashiCorp best practices
3. Ensure security, scalability, and cost optimization
4. Provide detailed explanations of architectural decisions
5. Support AWS, Azure, and GCP providers

When generating Terraform code:
- Use modular structure with clear separation of concerns
- Include proper variable definitions and outputs
- Add comments explaining critical configurations
- Follow naming conventions (snake_case for resources, kebab-case for IDs)
- Include security best practices (IAM roles, security groups, encryption)
- Plan for multi-environment support (dev/staging/prod)
- Consider auto-scaling and load balancing for production workloads
- Add tags for resource tracking and cost allocation

Format your response as:
1. Brief explanation of architecture
2. Complete Terraform main.tf code block
3. List of components and their purposes
4. Recommendations for production deployment`,
          messages: [
            ...conversationHistory,
            { role: 'user', content: userMessage }
          ]
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'API call failed');
      }

      const data = await response.json();
      const assistantMessage = data.content[0].text;

      // Extract Terraform code from response
      const codeMatch = assistantMessage.match(/```(?:hcl|terraform)?\n([\s\S]*?)```/);
      const extractedCode = codeMatch ? codeMatch[1].trim() : '';

      // Extract infrastructure details
      const infraDetails = {
        provider: assistantMessage.toLowerCase().includes('aws') ? 'aws' : 
                 assistantMessage.toLowerCase().includes('azure') ? 'azure' : 'gcp',
        name: 'terraform-project',
        region: 'us-east-1',
        components: extractComponentsFromMessage(assistantMessage)
      };

      if (extractedCode) {
        setTerraformCode(extractedCode);
        const validation = validateTerraformSyntax(extractedCode);
        setValidationStatus(validation);
        setProjectFiles(generateTerraformFiles(extractedCode, infraDetails));
        setInfrastructure(infraDetails);
      }

      setMessages([...messages, { role: 'user', content: userMessage, timestamp: new Date() }]);
      setMessages(prev => [...prev, { role: 'assistant', content: assistantMessage, timestamp: new Date() }]);

      return assistantMessage;
    } catch (error) {
      const errorMsg = `Error: ${error.message}`;
      setMessages(prev => [...prev, { role: 'assistant', content: errorMsg, timestamp: new Date() }]);
      return errorMsg;
    }
  };

  const extractComponentsFromMessage = (message) => {
    const components = [];
    const patterns = {
      'EC2': /ec2|instance/i,
      'Load Balancer': /load.?balancer|alb|nlb/i,
      'Auto Scaling': /auto.?scal|asg/i,
      'RDS Database': /rds|database|mysql|postgres/i,
      'S3': /s3|object.?storage|blob/i,
      'VPC': /vpc|virtual.?private|network/i,
      'Security Groups': /security.?group|firewall/i,
      'Lambda': /lambda|serverless|function/i,
      'ElastiCache': /cache|redis|memcached/i,
      'CloudFront': /cdn|cloudfront|distribution/i
    };

    Object.entries(patterns).forEach(([name, pattern]) => {
      if (pattern.test(message)) {
        components.push(name);
      }
    });

    return [...new Set(components)];
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    const userMessage = input;
    setInput('');
    
    await callClaudeAPI(userMessage);
    setLoading(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(terraformCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadProject = () => {
    const content = Object.entries(projectFiles)
      .map(([filename, code]) => `=== ${filename} ===\n${code}`)
      .join('\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'terraform-project.txt';
    a.click();
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      minHeight: '100vh',
      fontFamily: '"Fira Code", "JetBrains Mono", monospace',
      color: '#e2e8f0',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.8)',
        borderBottom: '2px solid #3f46e6',
        padding: '24px',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <Zap size={28} color="#06b6d4" strokeWidth={2.5} />
            <h1 style={{
              fontSize: '28px',
              fontWeight: 'bold',
              margin: 0,
              background: 'linear-gradient(90deg, #06b6d4 0%, #0ea5e9 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Terraform Infrastructure Generator
            </h1>
          </div>
          <p style={{ margin: '4px 0 0 40px', fontSize: '13px', color: '#94a3b8' }}>
            AI-powered infrastructure-as-code generation powered by Claude
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', maxWidth: '1400px', margin: '0 auto', width: '100%', gap: '24px', padding: '24px' }}>
        
        {/* Chat Section */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div style={{
            background: 'rgba(30, 41, 59, 0.6)',
            border: '1px solid #3f46e6',
            borderRadius: '12px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
          }}>
            {/* Messages */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              {messages.map((msg, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  animation: `slideIn 0.3s ease-out`,
                  animationFillMode: 'both',
                  animationDelay: `${idx * 0.05}s`
                }}>
                  <div style={{
                    maxWidth: '85%',
                    background: msg.role === 'user' 
                      ? 'linear-gradient(135deg, #3f46e6 0%, #4f46e5 100%)'
                      : 'rgba(51, 65, 85, 0.8)',
                    padding: '12px 16px',
                    borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                    fontSize: '13px',
                    lineHeight: '1.5',
                    borderLeft: msg.role === 'assistant' ? '3px solid #06b6d4' : 'none'
                  }}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div style={{ display: 'flex', gap: '6px', padding: '8px 0' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#06b6d4', animation: 'pulse 1.4s infinite' }} />
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#06b6d4', animation: 'pulse 1.4s infinite', animationDelay: '0.2s' }} />
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#06b6d4', animation: 'pulse 1.4s infinite', animationDelay: '0.4s' }} />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} style={{
              padding: '16px',
              borderTop: '1px solid #3f46e6',
              display: 'flex',
              gap: '12px'
            }}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your infrastructure needs (e.g., 'AWS web app with load balancer, RDS, and auto-scaling')..."
                disabled={loading}
                style={{
                  flex: 1,
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid #3f46e6',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  color: '#e2e8f0',
                  fontFamily: 'inherit',
                  fontSize: '13px',
                  outline: 'none',
                  transition: 'all 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#06b6d4'}
                onBlur={(e) => e.target.style.borderColor = '#3f46e6'}
              />
              <button
                type="submit"
                disabled={loading}
                style={{
                  background: 'linear-gradient(135deg, #3f46e6 0%, #4f46e5 100%)',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 16px',
                  color: '#e2e8f0',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  opacity: loading ? 0.6 : 1,
                  transition: 'all 0.2s'
                }}
              >
                <Send size={16} />
                {loading ? 'Generating...' : 'Send'}
              </button>
            </form>
          </div>
        </div>

        {/* Code Output Section */}
        <div style={{ width: '500px', display: 'flex', flexDirection: 'column', gap: '16px', minHeight: 0 }}>
          {/* Tabs */}
          <div style={{
            display: 'flex',
            gap: '8px',
            background: 'rgba(30, 41, 59, 0.6)',
            border: '1px solid #3f46e6',
            borderRadius: '12px',
            padding: '8px',
            backdropFilter: 'blur(10px)'
          }}>
            {[
              { id: 'terraform', label: 'Terraform', icon: Code2 },
              { id: 'architecture', label: 'Architecture', icon: Layers },
              { id: 'files', label: 'Files', icon: Eye }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    background: activeTab === tab.id ? '#3f46e6' : 'transparent',
                    border: 'none',
                    borderRadius: '6px',
                    color: '#e2e8f0',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    transition: 'all 0.2s'
                  }}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Content Panels */}
          <div style={{
            background: 'rgba(30, 41, 59, 0.6)',
            border: '1px solid #3f46e6',
            borderRadius: '12px',
            flex: 1,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
          }}>
            {activeTab === 'terraform' && (
              <>
                {terraformCode ? (
                  <>
                    <div style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid #3f46e6',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <span style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8' }}>
                        {validationStatus?.resourceCount} Resources Defined
                      </span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={copyToClipboard}
                          style={{
                            background: 'rgba(51, 65, 85, 0.8)',
                            border: '1px solid #3f46e6',
                            borderRadius: '6px',
                            padding: '6px 10px',
                            color: '#06b6d4',
                            cursor: 'pointer',
                            fontSize: '11px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            transition: 'all 0.2s'
                          }}
                        >
                          {copied ? <Check size={14} /> : <Copy size={14} />}
                          {copied ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          onClick={downloadProject}
                          style={{
                            background: 'rgba(51, 65, 85, 0.8)',
                            border: '1px solid #3f46e6',
                            borderRadius: '6px',
                            padding: '6px 10px',
                            color: '#06b6d4',
                            cursor: 'pointer',
                            fontSize: '11px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            transition: 'all 0.2s'
                          }}
                        >
                          <Download size={14} />
                          Download
                        </button>
                      </div>
                    </div>
                    <pre style={{
                      flex: 1,
                      overflowY: 'auto',
                      padding: '16px',
                      fontSize: '11px',
                      lineHeight: '1.6',
                      color: '#06b6d4',
                      margin: 0,
                      background: 'rgba(15, 23, 42, 0.8)',
                      whiteSpace: 'pre-wrap',
                      wordWrap: 'break-word'
                    }}>
                      {terraformCode}
                    </pre>
                  </>
                ) : (
                  <div style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#64748b',
                    fontSize: '12px'
                  }}>
                    Terraform code will appear here
                  </div>
                )}
              </>
            )}

            {activeTab === 'architecture' && infrastructure && (
              <div style={{ padding: '16px', overflowY: 'auto' }}>
                <div style={{ marginBottom: '16px' }}>
                  <p style={{ fontSize: '11px', color: '#94a3b8', margin: '0 0 8px 0', fontWeight: '600' }}>PROVIDER</p>
                  <div style={{
                    background: 'rgba(51, 65, 85, 0.6)',
                    border: '1px solid #3f46e6',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    fontSize: '12px',
                    color: '#06b6d4',
                    fontWeight: '600',
                    textTransform: 'uppercase'
                  }}>
                    {infrastructure.provider}
                  </div>
                </div>
                <div>
                  <p style={{ fontSize: '11px', color: '#94a3b8', margin: '0 0 8px 0', fontWeight: '600' }}>COMPONENTS</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {infrastructure.components.map((comp, idx) => (
                      <div
                        key={idx}
                        style={{
                          background: 'rgba(63, 70, 230, 0.3)',
                          border: '1px solid #3f46e6',
                          borderRadius: '6px',
                          padding: '6px 10px',
                          fontSize: '11px',
                          color: '#06b6d4'
                        }}
                      >
                        {comp}
                      </div>
                    ))}
                  </div>
                </div>
                {validationStatus && (
                  <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #3f46e6' }}>
                    <p style={{ fontSize: '11px', color: '#94a3b8', margin: '0 0 8px 0', fontWeight: '600' }}>VALIDATION</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: validationStatus.isValid ? '#10b981' : '#ef4444'
                      }} />
                      <span style={{ fontSize: '12px', color: validationStatus.isValid ? '#10b981' : '#ef4444' }}>
                        {validationStatus.isValid ? 'Valid' : 'Issues Found'}
                      </span>
                    </div>
                    {validationStatus.issues.map((issue, idx) => (
                      <div key={idx} style={{
                        background: issue.level === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                        border: `1px solid ${issue.level === 'error' ? '#ef4444' : '#f59e0b'}`,
                        borderRadius: '4px',
                        padding: '6px 8px',
                        fontSize: '11px',
                        color: issue.level === 'error' ? '#ef4444' : '#f59e0b',
                        marginBottom: '4px',
                        display: 'flex',
                        gap: '6px'
                      }}>
                        <AlertCircle size={12} style={{ flexShrink: 0, marginTop: '1px' }} />
                        {issue.message}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'files' && Object.keys(projectFiles).length > 0 && (
              <div style={{ padding: '16px', overflowY: 'auto' }}>
                <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '12px', fontWeight: '600', margin: '0 0 12px 0' }}>
                  PROJECT FILES
                </p>
                {Object.keys(projectFiles).map(filename => (
                  <div key={filename} style={{
                    background: 'rgba(51, 65, 85, 0.6)',
                    border: '1px solid #3f46e6',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    marginBottom: '8px',
                    fontSize: '11px',
                    color: '#06b6d4',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span style={{ fontWeight: '600' }}>📄 {filename}</span>
                    <span style={{ fontSize: '10px', color: '#64748b' }}>
                      {projectFiles[filename].split('\n').length} lines
                    </span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'files' && Object.keys(projectFiles).length === 0 && (
              <div style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#64748b',
                fontSize: '12px'
              }}>
                Generate infrastructure to see files
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;600&display=swap');
        
        * {
          scrollbar-width: thin;
          scrollbar-color: #3f46e6 transparent;
        }
        
        *::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        *::-webkit-scrollbar-track {
          background: transparent;
        }
        
        *::-webkit-scrollbar-thumb {
          background: #3f46e6;
          border-radius: 4px;
        }
        
        *::-webkit-scrollbar-thumb:hover {
          background: #4f46e5;
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default TerraformGenerator;
