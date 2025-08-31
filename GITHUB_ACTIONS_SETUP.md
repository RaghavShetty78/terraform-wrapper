# GitHub Actions Setup Guide

This guide explains how to set up all the GitHub Actions workflows for the Terraform Wrapper system.

## 🚀 Overview

The GitHub Actions workflows provide:
- **Automated PR checks** with security scanning, cost analysis, and Terraform validation
- **Development deployments** to dev environment
- **Production deployments** with approval workflows
- **Emergency rollback** capabilities
- **Scheduled operations** for security, cost, and health monitoring

## 📁 Workflow Files

### 1. **PR Checks** (`.github/workflows/pr-checks.yml`)
- Runs on every PR and push to main/develop/staging
- Performs security scanning with tfsec and Trivy
- Runs cost analysis with Infracost
- Validates Terraform configurations
- Comments results on PRs

### 2. **Development Deployment** (`.github/workflows/deploy-dev.yml`)
- Automatically deploys to development environment
- Triggers on push to `develop` branch
- Can be manually triggered for specific environments

### 3. **Production Deployment** (`.github/workflows/deploy-prod.yml`)
- Deploys to production with manual approval
- Runs comprehensive pre-deployment checks
- Requires environment approval
- Includes health checks and verification

### 4. **Emergency Rollback** (`.github/workflows/emergency-rollback.yml`)
- Manual trigger for emergency situations
- Rolls back to previous deployment or specific commit
- Available for all environments

### 5. **Scheduled Operations** (`.github/workflows/scheduled-operations.yml`)
- Runs daily at 2 AM UTC
- Performs security scans, cost analysis, and health checks
- Creates GitHub issues for critical findings
- Can be manually triggered

## 🔐 Required GitHub Secrets

### **AWS Credentials**
```bash
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
```

### **Terraform Backend**
```bash
TF_STATE_BUCKET=your-terraform-state-bucket-name
TF_LOCK_TABLE=your-terraform-lock-table-name
```

### **Terraform Wrapper Integration**
```bash
TF_WRAPPER_WEBHOOK_URL=http://your-terraform-wrapper-url:5000
```

## 🏗️ Environment Protection Rules

### **Development Environment**
1. Go to **Settings** → **Environments**
2. Click **New environment**
3. Name: `development`
4. **Protection rules**: None (auto-deploy)

### **Staging Environment**
1. Go to **Settings** → **Environments**
2. Click **New environment**
3. Name: `staging`
4. **Protection rules**:
   - ✅ **Required reviewers**: Add staging approvers
   - ✅ **Wait timer**: 0 minutes
   - ✅ **Deployment branches**: `develop` branch

### **Production Environment**
1. Go to **Settings** → **Environments**
2. Click **New environment**
3. Name: `production`
4. **Protection rules**:
   - ✅ **Required reviewers**: Add production approvers
   - ✅ **Wait timer**: 0 minutes
   - ✅ **Deployment branches**: `main` branch
   - ✅ **Required status checks**: 
     - `terraform-validate` (from PR checks)
     - `security-scan` (from PR checks)
     - `cost-analysis` (from PR checks)

## 🔧 Setup Steps

### **Step 1: Create Required Secrets**
1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Add the following secrets:

```bash
# AWS Configuration
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key

# Terraform Backend
TF_STATE_BUCKET=terraform-state-your-project
TF_LOCK_TABLE=terraform-locks-your-project

# Terraform Wrapper
TF_WRAPPER_WEBHOOK_URL=http://localhost:5000
```

### **Step 2: Set Up AWS IAM User**
Create an IAM user with the following permissions:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ec2:*",
        "rds:*",
        "s3:*",
        "iam:*",
        "elasticloadbalancing:*",
        "autoscaling:*",
        "cloudwatch:*",
        "logs:*",
        "lambda:*",
        "apigateway:*",
        "route53:*",
        "acm:*",
        "waf:*",
        "shield:*",
        "config:*",
        "organizations:*",
        "sts:GetCallerIdentity"
      ],
      "Resource": "*"
    }
  ]
}
```

### **Step 3: Create S3 Backend for Terraform State**
```bash
# Create S3 bucket for Terraform state
aws s3 mb s3://terraform-state-your-project --region us-east-1

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket terraform-state-your-project \
  --versioning-configuration Status=Enabled

# Create DynamoDB table for state locking
aws dynamodb create-table \
  --table-name terraform-locks-your-project \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5 \
  --region us-east-1
```

### **Step 4: Configure Environment Protection Rules**
1. **Development Environment**:
   - No protection rules needed
   - Auto-deploys on push to `develop`

2. **Staging Environment**:
   - Add required reviewers (staging team)
   - Set wait timer to 0 minutes
   - Restrict to `develop` branch

3. **Production Environment**:
   - Add required reviewers (production team)
   - Set wait timer to 0 minutes
   - Restrict to `main` branch
   - Require status checks to pass

### **Step 5: Test the Workflows**
1. **Test PR Checks**:
   - Create a new branch
   - Make changes to Terraform files
   - Create a PR
   - Verify checks run automatically

2. **Test Development Deployment**:
   - Push to `develop` branch
   - Verify deployment workflow runs
   - Check AWS resources are created

3. **Test Production Deployment**:
   - Merge PR to `main` branch
   - Verify approval workflow starts
   - Approve the deployment
   - Verify production deployment completes

## 📊 Workflow Execution Flow

### **PR Creation Flow**
```
Developer creates PR → GitHub Actions trigger → PR checks run → Results posted to PR
```

### **Development Deployment Flow**
```
Push to develop → Auto-deploy workflow → Terraform apply → Health checks → Success
```

### **Production Deployment Flow**
```
Push to main → Pre-deployment checks → Approval required → Manual approval → Deploy → Verify
```

### **Emergency Rollback Flow**
```
Manual trigger → Select environment → Rollback to previous state → Verify → Success
```

### **Scheduled Operations Flow**
```
Daily at 2 AM → Security scan → Cost analysis → Health check → Create issues if needed
```

## 🔍 Monitoring and Notifications

### **GitHub Actions Dashboard**
- Monitor workflow runs in **Actions** tab
- View logs and artifacts for each run
- Check workflow status and failures

### **Terraform Wrapper Integration**
- Real-time updates via webhooks
- Live monitoring of deployments
- Security and cost analysis results

### **Automated Issue Creation**
- Security issues for high-severity findings
- Cost alerts for high-impact changes
- Health alerts for infrastructure problems

## 🆘 Troubleshooting

### **Common Issues**

#### **1. Workflow Not Triggering**
```bash
# Check workflow file syntax
# Verify trigger conditions
# Check file paths in triggers
```

#### **2. AWS Credentials Error**
```bash
# Verify AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY secrets
# Check IAM user permissions
# Verify AWS region configuration
```

#### **3. Terraform Backend Error**
```bash
# Verify S3 bucket exists and is accessible
# Check DynamoDB table exists
# Verify bucket and table names in secrets
```

#### **4. Security Tools Installation Failed**
```bash
# Check tool versions in workflow
# Verify download URLs are accessible
# Check GitHub Actions runner environment
```

### **Debug Commands**
```bash
# Check workflow run logs
# Verify secrets are set correctly
# Test AWS connectivity
aws sts get-caller-identity

# Test S3 access
aws s3 ls s3://your-terraform-state-bucket

# Test DynamoDB access
aws dynamodb describe-table --table-name your-lock-table
```

## 🎯 Best Practices

### **1. Security**
- Use least-privilege IAM policies
- Rotate AWS access keys regularly
- Enable MFA for GitHub accounts
- Review security scan results promptly

### **2. Cost Management**
- Set up cost alerts and budgets
- Review cost analysis results
- Optimize resource configurations
- Use spot instances where appropriate

### **3. Deployment Strategy**
- Test in development first
- Use staging for pre-production validation
- Require approval for production deployments
- Have rollback procedures ready

### **4. Monitoring**
- Set up comprehensive logging
- Monitor resource health
- Track deployment metrics
- Set up alerting for critical issues

## 🚀 Advanced Configuration

### **Custom Workflow Triggers**
```yaml
on:
  push:
    branches: [ main, develop, staging ]
    paths: [ '**.tf', '**.tfvars', '**.hcl' ]
  pull_request:
    branches: [ main, develop ]
    paths: [ '**.tf', '**.tfvars', '**.hcl' ]
  workflow_dispatch:
    inputs:
      environment:
        description: 'Environment to deploy'
        required: true
        type: choice
        options: [ development, staging, production ]
```

### **Environment-Specific Variables**
```yaml
env:
  TF_VERSION: "1.5.0"
  AWS_REGION: "us-east-1"
  ENVIRONMENT: ${{ github.event.inputs.environment || 'development' }}
```

### **Conditional Steps**
```yaml
- name: Production Health Check
  if: github.ref == 'refs/heads/main'
  run: |
    echo "Running production health checks..."
```

### **Matrix Strategy**
```yaml
strategy:
  matrix:
    environment: [development, staging, production]
    include:
      - environment: development
        branch: develop
      - environment: staging
        branch: staging
      - environment: production
        branch: main
```

## 📚 Additional Resources

### **GitHub Actions Documentation**
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Workflow Syntax Reference](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)
- [Environment Protection Rules](https://docs.github.com/en/actions/deployment/targeting-different-environments/using-environments-for-deployment)

### **Terraform Documentation**
- [Terraform Documentation](https://www.terraform.io/docs)
- [Terraform Backend Configuration](https://www.terraform.io/language/settings/backends)
- [Terraform Workspaces](https://www.terraform.io/language/state/workspaces)

### **Security Tools**
- [tfsec Documentation](https://aquasecurity.github.io/tfsec/)
- [Trivy Documentation](https://aquasecurity.github.io/trivy/)
- [Infracost Documentation](https://www.infracost.io/docs/)

---

**Happy Infrastructure Automation! 🚀**

With these GitHub Actions workflows, you have a complete CI/CD pipeline that:
- Automates all Terraform operations
- Ensures security and compliance
- Manages costs effectively
- Provides emergency rollback capabilities
- Monitors infrastructure health continuously
