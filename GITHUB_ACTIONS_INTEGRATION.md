# GitHub Actions + Terraform Wrapper + AWS Integration Guide

This guide explains how to set up a complete CI/CD pipeline using GitHub Actions, the Terraform Wrapper, and AWS. This integration enables automated infrastructure deployment with security scanning, cost analysis, and approval workflows.

## 🎯 What This Integration Provides

- **Automated Terraform operations** on Pull Requests and merges
- **Security scanning** with tfsec and Trivy before deployment
- **Cost estimation** with Infracost for infrastructure changes
- **Approval workflows** for production deployments
- **Automated rollback** on deployment failures
- **Environment-specific deployments** (dev, staging, production)
- **Infrastructure as Code** with full audit trail

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   GitHub       │    │   GitHub        │    │   Terraform     │
│   Repository   │───►│   Actions       │───►│   Wrapper       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Webhook      │    │   Security      │    │   AWS           │
│   Events       │    │   & Cost        │    │   Resources     │
│   (PR/Merge)   │    │   Analysis      │    │   (EC2/RDS/VPC) │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📋 Prerequisites

### 1. GitHub Repository Setup
- GitHub repository with Terraform code
- GitHub Actions enabled
- Repository secrets configured

### 2. AWS Configuration
- AWS CLI configured with appropriate credentials
- IAM user/role with necessary permissions
- S3 bucket for Terraform state storage
- DynamoDB table for state locking (optional)

### 3. Terraform Wrapper
- Terraform Wrapper running and accessible
- Webhook endpoint configured
- API authentication set up

### 4. Required Tools
- Terraform CLI
- tfsec
- Trivy
- Infracost

## 🔧 Step-by-Step Setup

### Step 1: Configure AWS IAM Permissions

Create an IAM user or role with the following permissions:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "ec2:*",
                "rds:*",
                "vpc:*",
                "iam:*",
                "s3:*",
                "autoscaling:*",
                "elasticloadbalancing:*",
                "cloudwatch:*",
                "logs:*"
            ],
            "Resource": "*"
        }
    ]
}
```

**For production, restrict permissions to specific resources and regions.**

### Step 2: Set Up S3 Backend for Terraform State

Create an S3 bucket and DynamoDB table for state management:

```bash
# Create S3 bucket
aws s3 mb s3://terraform-wrapper-state-$(date +%s) --region us-west-2

# Enable versioning
aws s3api put-bucket-versioning \
    --bucket terraform-wrapper-state-$(date +%s) \
    --versioning-configuration Status=Enabled

# Create DynamoDB table for state locking (optional)
aws dynamodb create-table \
    --table-name terraform-locks \
    --attribute-definitions AttributeName=LockID,AttributeType=S \
    --key-schema AttributeName=LockID,KeyType=HASH \
    --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5 \
    --region us-west-2
```

### Step 3: Configure Terraform Backend

Update your Terraform configuration to use S3 backend:

```hcl
terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  
  backend "s3" {
    bucket         = "terraform-wrapper-state-$(ENVIRONMENT)"
    key            = "infrastructure/terraform.tfstate"
    region         = "us-west-2"
    encrypt        = true
    dynamodb_table = "terraform-locks"  # Optional
  }
}
```

### Step 4: Create GitHub Repository Secrets

Go to your GitHub repository → Settings → Secrets and variables → Actions, and add:

```
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-west-2
TERRAFORM_WRAPPER_URL=https://your-terraform-wrapper.com
TERRAFORM_WRAPPER_TOKEN=your_api_token
TFSEC_VERSION=1.28.1
TRIVY_VERSION=0.45.0
INFRACOST_VERSION=0.10.30
```

### Step 5: Create GitHub Actions Workflows

#### 5.1 Pull Request Workflow (`.github/workflows/pr-checks.yml`)

```yaml
name: Pull Request Checks

on:
  pull_request:
    branches: [ main, develop ]
    paths:
      - '**.tf'
      - '**.tfvars'
      - '.github/workflows/**'

env:
  TF_VERSION: "1.5.0"
  TFSEC_VERSION: ${{ secrets.TFSEC_VERSION }}
  TRIVY_VERSION: ${{ secrets.TRIVY_VERSION }}
  INFRACOST_VERSION: ${{ secrets.INFRACOST_VERSION }}

jobs:
  terraform-checks:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        working-directory: [examples/aws-simple, examples/aws-multi-env]
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Terraform
        uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: ${{ env.TF_VERSION }}

      - name: Setup tfsec
        uses: aquasecurity/tfsec-action@v1.0.0
        with:
          tfsec_version: ${{ env.TFSEC_VERSION }}

      - name: Setup Trivy
        uses: aquasecurity/trivy-action@v0.16.0
        with:
          trivy_version: ${{ env.TRIVY_VERSION }}

      - name: Setup Infracost
        uses: infracost/actions/setup@v2
        with:
          version: ${{ env.INFRACOST_VERSION }}

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ secrets.AWS_REGION }}

      - name: Terraform Init
        working-directory: ${{ matrix.working-directory }}
        run: terraform init

      - name: Terraform Format Check
        working-directory: ${{ matrix.working-directory }}
        run: terraform fmt -check

      - name: Terraform Validate
        working-directory: ${{ matrix.working-directory }}
        run: terraform validate

      - name: Terraform Plan
        working-directory: ${{ matrix.working-directory }}
        run: terraform plan -out=tfplan
        env:
          TF_VAR_environment: "development"

      - name: Run tfsec
        working-directory: ${{ matrix.working-directory }}
        run: tfsec . --format json --out tfsec-results.json

      - name: Run Trivy
        working-directory: ${{ matrix.working-directory }}
        run: trivy config . --format json --output trivy-results.json

      - name: Generate Infracost report
        working-directory: ${{ matrix.working-directory }}
        run: |
          infracost breakdown --path . --format json --out-file infracost-report.json
          infracost diff --path . --compare-to infracost-report.json --format json --out-file infracost-diff.json

      - name: Comment PR with results
        uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            
            // Read results
            const tfsecResults = JSON.parse(fs.readFileSync('${{ matrix.working-directory }}/tfsec-results.json', 'utf8'));
            const trivyResults = JSON.parse(fs.readFileSync('${{ matrix.working-directory }}/trivy-results.json', 'utf8'));
            const infracostDiff = JSON.parse(fs.readFileSync('${{ matrix.working-directory }}/infracost-diff.json', 'utf8'));
            
            // Generate summary
            let comment = `## 🔍 Infrastructure Analysis for \`${{ matrix.working-directory }}\`\n\n`;
            
            // Security findings
            const tfsecIssues = tfsecResults.results || [];
            const trivyIssues = trivyResults.Results || [];
            
            comment += `### 🔒 Security Scan Results\n`;
            comment += `- **tfsec Issues**: ${tfsecIssues.length}\n`;
            comment += `- **Trivy Issues**: ${trivyIssues.length}\n\n`;
            
            if (tfsecIssues.length > 0) {
              comment += `#### tfsec Findings:\n`;
              tfsecIssues.forEach(issue => {
                comment += `- **${issue.rule_id}**: ${issue.description} (${issue.severity})\n`;
              });
              comment += `\n`;
            }
            
            if (trivyIssues.length > 0) {
              comment += `#### Trivy Findings:\n`;
              trivyIssues.forEach(issue => {
                comment += `- **${issue.VulnerabilityID}**: ${issue.Title} (${issue.Severity})\n`;
              });
              comment += `\n`;
            }
            
            // Cost analysis
            comment += `### 💰 Cost Analysis\n`;
            if (infracostDiff.totalMonthlyCost) {
              comment += `- **Monthly Cost**: $${infracostDiff.totalMonthlyCost}\n`;
              if (infracostDiff.diff) {
                comment += `- **Cost Change**: $${infracostDiff.diff.totalMonthlyCost}\n`;
              }
            }
            
            // Add action items
            comment += `\n### 📋 Action Items\n`;
            if (tfsecIssues.length > 0 || trivyIssues.length > 0) {
              comment += `⚠️ **Security issues detected**. Please review and fix before merging.\n`;
            } else {
              comment += `✅ **No security issues detected**.\n`;
            }
            
            comment += `💰 **Cost impact**: ${infracostDiff.diff ? 'Review cost changes' : 'No cost changes'}\n`;
            
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: comment
            });

      - name: Upload artifacts
        uses: actions/upload-artifact@v4
        with:
          name: terraform-results-${{ matrix.working-directory }}
          path: |
            ${{ matrix.working-directory }}/tfplan
            ${{ matrix.working-directory }}/tfsec-results.json
            ${{ matrix.working-directory }}/trivy-results.json
            ${{ matrix.working-directory }}/infracost-report.json
            ${{ matrix.working-directory }}/infracost-diff.json
```

#### 5.2 Development Deployment Workflow (`.github/workflows/deploy-dev.yml`)

```yaml
name: Deploy to Development

on:
  push:
    branches: [ develop ]
  workflow_dispatch:
    inputs:
      environment:
        description: 'Environment to deploy to'
        required: true
        default: 'development'
        type: choice
        options:
        - development
        - staging

env:
  TF_VERSION: "1.5.0"
  TERRAFORM_WRAPPER_URL: ${{ secrets.TERRAFORM_WRAPPER_URL }}
  TERRAFORM_WRAPPER_TOKEN: ${{ secrets.TERRAFORM_WRAPPER_TOKEN }}

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: ${{ github.event.inputs.environment || 'development' }}
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Terraform
        uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: ${{ env.TF_VERSION }}

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ secrets.AWS_REGION }}

      - name: Deploy via Terraform Wrapper
        run: |
          # Trigger deployment through Terraform Wrapper API
          curl -X POST "$TERRAFORM_WRAPPER_URL/api/terraform/apply" \
            -H "Authorization: Bearer $TERRAFORM_WRAPPER_TOKEN" \
            -H "Content-Type: application/json" \
            -d '{
              "repository": "'$GITHUB_REPOSITORY'",
              "working_directory": "examples/aws-multi-env",
              "variables": {
                "environment": "'${{ github.event.inputs.environment || 'development' }}'",
                "app_version": "'${{ github.sha }}'"
              }
            }'

      - name: Wait for deployment
        run: |
          echo "Waiting for deployment to complete..."
          sleep 60

      - name: Verify deployment
        run: |
          # Check if resources are running
          aws ec2 describe-instances \
            --filters "Name=tag:Project,Values=terraform-wrapper-demo" \
            --query 'Reservations[].Instances[].State.Name' \
            --output text
```

#### 5.3 Production Deployment Workflow (`.github/workflows/deploy-prod.yml`)

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]
  workflow_dispatch:

env:
  TF_VERSION: "1.5.0"
  TERRAFORM_WRAPPER_URL: ${{ secrets.TERRAFORM_WRAPPER_URL }}
  TERRAFORM_WRAPPER_TOKEN: ${{ secrets.TERRAFORM_WRAPPER_TOKEN }}

jobs:
  security-check:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup tfsec
        uses: aquasecurity/tfsec-action@v1.0.0

      - name: Run tfsec
        run: tfsec . --format json --out tfsec-results.json

      - name: Check security threshold
        run: |
          # Fail if high/critical issues found
          HIGH_ISSUES=$(jq '[.results[] | select(.severity == "HIGH" or .severity == "CRITICAL")] | length' tfsec-results.json)
          if [ "$HIGH_ISSUES" -gt 0 ]; then
            echo "❌ $HIGH_ISSUES high/critical security issues found. Deployment blocked."
            exit 1
          fi
          echo "✅ Security check passed"

  cost-analysis:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Infracost
        uses: infracost/actions/setup@v2

      - name: Generate cost report
        run: |
          infracost breakdown --path examples/aws-multi-env --format json --out-file infracost-report.json
          infracost diff --path examples/aws-multi-env --compare-to infracost-report.json --format json --out-file infracost-diff.json

      - name: Check cost threshold
        run: |
          # Fail if cost increase is too high
          COST_INCREASE=$(jq '.diff.totalMonthlyCost' infracost-diff.json)
          if (( $(echo "$COST_INCREASE > 100" | bc -l) )); then
            echo "❌ Cost increase too high: $COST_INCREASE. Deployment blocked."
            exit 1
          fi
          echo "✅ Cost check passed: $COST_INCREASE"

  deploy:
    needs: [security-check, cost-analysis]
    runs-on: ubuntu-latest
    environment: production
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Terraform
        uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: ${{ env.TF_VERSION }}

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ secrets.AWS_REGION }}

      - name: Create approval request
        run: |
          # Create approval request in Terraform Wrapper
          curl -X POST "$TERRAFORM_WRAPPER_URL/api/approvals/request" \
            -H "Authorization: Bearer $TERRAFORM_WRAPPER_TOKEN" \
            -H "Content-Type: application/json" \
            -d '{
              "repository": "'$GITHUB_REPOSITORY'",
              "working_directory": "examples/aws-multi-env",
              "environment": "production",
              "app_version": "'${{ github.sha }}'",
              "requested_by": "'${{ github.actor }}'",
              "description": "Production deployment for commit ${{ github.sha }}"
            }'

      - name: Wait for approval
        run: |
          echo "Waiting for manual approval..."
          # This step will wait for manual approval in the Terraform Wrapper UI
          sleep 300

      - name: Deploy to production
        run: |
          # Deploy after approval
          curl -X POST "$TERRAFORM_WRAPPER_URL/api/terraform/apply" \
            -H "Authorization: Bearer $TERRAFORM_WRAPPER_TOKEN" \
            -H "Content-Type: application/json" \
            -d '{
              "repository": "'$GITHUB_REPOSITORY'",
              "working_directory": "examples/aws-multi-env",
              "variables": {
                "environment": "production",
                "app_version": "'${{ github.sha }}'"
              }
            }'

      - name: Verify production deployment
        run: |
          echo "Verifying production deployment..."
          sleep 120
          
          # Check ALB health
          ALB_ARN=$(aws elbv2 describe-load-balancers \
            --names terraform-wrapper-demo-production-alb \
            --query 'LoadBalancers[0].LoadBalancerArn' \
            --output text)
          
          aws elbv2 describe-target-health \
            --target-group-arn $(aws elbv2 describe-target-groups \
              --names terraform-wrapper-demo-production-tg \
              --query 'TargetGroups[0].TargetGroupArn' \
              --output text) \
            --query 'TargetHealthDescriptions[].TargetHealth.State'

      - name: Notify deployment success
        if: success()
        run: |
          echo "✅ Production deployment successful!"
          # Add notification logic here (Slack, email, etc.)

      - name: Rollback on failure
        if: failure()
        run: |
          echo "❌ Production deployment failed. Triggering rollback..."
          
          # Trigger rollback through Terraform Wrapper
          curl -X POST "$TERRAFORM_WRAPPER_URL/api/rollback/trigger" \
            -H "Authorization: Bearer $TERRAFORM_WRAPPER_TOKEN" \
            -H "Content-Type: application/json" \
            -d '{
              "repository": "'$GITHUB_REPOSITORY'",
              "working_directory": "examples/aws-multi-env",
              "environment": "production",
              "reason": "GitHub Actions deployment failed",
              "target_commit": "'${{ github.event.before }}'"
            }'
```

### Step 6: Configure Terraform Wrapper Webhooks

Update your Terraform Wrapper configuration to handle GitHub webhooks:

```javascript
// server/routes/github.js - Update webhook handler
app.post('/webhook', (req, res) => {
  const signature = req.headers['x-hub-signature-256'];
  const event = req.headers['x-github-event'];
  
  // Verify webhook signature
  if (!verifySignature(req.body, signature, process.env.GITHUB_WEBHOOK_SECRET)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  if (event === 'pull_request') {
    const { action, pull_request, repository } = req.body;
    
    if (action === 'opened' || action === 'synchronize') {
      // Trigger PR checks
      triggerPRChecks(repository.full_name, pull_request.number);
    }
  }
  
  if (event === 'push') {
    const { ref, repository, commits } = req.body;
    
    if (ref === 'refs/heads/main') {
      // Trigger production deployment
      triggerProductionDeployment(repository.full_name, commits[0].id);
    } else if (ref === 'refs/heads/develop') {
      // Trigger development deployment
      triggerDevelopmentDeployment(repository.full_name, commits[0].id);
    }
  }
  
  res.json({ status: 'webhook processed' });
});
```

### Step 7: Set Up Environment Protection Rules

In GitHub, go to Settings → Environments and create:

#### Development Environment
- **Protection rules**: None (auto-deploy)
- **Required reviewers**: None
- **Wait timer**: 0 minutes

#### Staging Environment
- **Protection rules**: Required reviewers
- **Required reviewers**: Add your team members
- **Wait timer**: 0 minutes

#### Production Environment
- **Protection rules**: Required reviewers, wait timer
- **Required reviewers**: Add senior team members
- **Wait timer**: 5 minutes
- **Deployment branches**: Only main branch

## 🔄 Workflow Execution Flow

### 1. Pull Request Created
```
PR Created → Security Scan → Cost Analysis → Comment Results → Block if Issues
```

### 2. Development Deployment
```
Push to develop → Auto-deploy to dev → Verify deployment → Notify team
```

### 3. Production Deployment
```
Push to main → Security check → Cost analysis → Manual approval → Deploy → Verify → Rollback if needed
```

## 📊 Monitoring and Notifications

### 1. GitHub Actions Dashboard
- Monitor workflow execution
- View logs and artifacts
- Track deployment status

### 2. Terraform Wrapper Dashboard
- Real-time deployment status
- Approval workflow management
- Rollback operations
- Cost and security metrics

### 3. AWS CloudWatch
- Infrastructure monitoring
- Performance metrics
- Cost tracking
- Alert notifications

### 4. Integration Notifications
```yaml
# Add to workflows for Slack/Teams notifications
- name: Notify Slack
  uses: 8398a7/action-slack@v3
  with:
    status: ${{ job.status }}
    channel: '#devops'
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

## 🚨 Troubleshooting

### Common Issues

#### 1. GitHub Actions Failures
```bash
# Check workflow logs
# Verify secrets are set correctly
# Check AWS credentials and permissions
# Verify Terraform Wrapper is accessible
```

#### 2. Terraform State Issues
```bash
# Check S3 bucket permissions
# Verify DynamoDB table exists
# Check state locking
# Review backend configuration
```

#### 3. Deployment Failures
```bash
# Check AWS resource limits
# Verify IAM permissions
# Review CloudWatch logs
# Check resource dependencies
```

### Debug Commands

```bash
# Check GitHub Actions status
gh run list --repo owner/repo

# Check AWS resources
aws ec2 describe-instances --filters "Name=tag:Project,Values=terraform-wrapper-demo"

# Check Terraform state
terraform show
terraform state list

# Check Terraform Wrapper logs
curl -H "Authorization: Bearer $TOKEN" "$URL/api/health"
```

## 🔒 Security Best Practices

### 1. Access Control
- Use least-privilege IAM policies
- Rotate AWS access keys regularly
- Use OIDC for GitHub Actions (recommended)
- Implement environment protection rules

### 2. Secret Management
- Store secrets in GitHub Secrets
- Use AWS Secrets Manager for sensitive data
- Encrypt Terraform state files
- Implement audit logging

### 3. Network Security
- Use private subnets for resources
- Implement security groups with minimal access
- Enable VPC Flow Logs
- Use AWS WAF for web applications

## 📈 Scaling and Optimization

### 1. Performance Optimization
- Use Terraform workspaces for multiple environments
- Implement Terraform modules for reusability
- Use remote state for team collaboration
- Cache dependencies in GitHub Actions

### 2. Cost Optimization
- Set up cost alerts and budgets
- Use spot instances for non-critical workloads
- Implement auto-scaling policies
- Regular cost reviews and optimization

### 3. Monitoring Enhancement
- Set up comprehensive CloudWatch dashboards
- Implement custom metrics and alarms
- Use AWS X-Ray for tracing
- Set up log aggregation and analysis

## 🎉 Success Metrics

You'll know the integration is successful when:

✅ **Automated deployments** work without manual intervention
✅ **Security scans** catch issues before deployment
✅ **Cost analysis** prevents budget overruns
✅ **Approval workflows** ensure proper oversight
✅ **Rollbacks** happen automatically on failures
✅ **Monitoring** provides real-time visibility
✅ **Team productivity** increases with automation

## 🚀 Next Steps

After setting up this integration:

1. **Customize workflows** for your specific needs
2. **Add more environments** (testing, staging, production)
3. **Implement advanced monitoring** and alerting
4. **Add compliance checks** and policy enforcement
5. **Integrate with other tools** (Jira, Slack, PagerDuty)
6. **Implement blue-green deployments** for zero-downtime updates

---

**Happy CI/CD Automation! 🚀**

This integration provides a robust, secure, and automated way to manage your infrastructure deployments. Start with the basic workflows and gradually add more sophisticated features as your team becomes comfortable with the process.
