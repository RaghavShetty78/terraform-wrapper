# Terraform Wrapper Examples - Complete Guide

This document provides a comprehensive overview of all the AWS examples included with the Terraform Wrapper and how to use them effectively.

## 🎯 What You'll Learn

By following these examples, you'll learn how to:

1. **Deploy real AWS infrastructure** using Terraform
2. **Test all Terraform Wrapper features** with actual resources
3. **Understand security scanning** with tfsec and Trivy
4. **Analyze costs** with Infracost
5. **Manage deployments** through the approval workflow
6. **Handle rollbacks** when things go wrong
7. **Work with different environments** (dev, staging, production)

## 📁 Available Examples

### 1. 🚀 Simple Example (`examples/aws-simple/`)

**Perfect for:** Beginners, first-time users, quick testing

**What it creates:**
- VPC with public and private subnets
- EC2 instance running Apache + PHP
- RDS MySQL database
- Security groups with proper access controls
- Basic networking (Internet Gateway, Route Tables)

**Estimated cost:** $25-35/month

**Deployment time:** 5-10 minutes

**Files included:**
- `main.tf` - Main infrastructure definition
- `variables.tf` - Variable definitions
- `terraform.tfvars` - Pre-configured values
- `user_data.sh` - EC2 instance setup script
- `README.md` - Detailed setup instructions

### 2. 🏗️ Multi-Environment Example (`examples/aws-multi-env/`)

**Perfect for:** Advanced users, production testing, environment management

**What it creates:**
- Multi-AZ VPC with public, private, and database subnets
- Application Load Balancer for high availability
- Auto Scaling Group with launch templates
- RDS database with environment-specific configurations
- CloudWatch monitoring and alarms (production)
- IAM roles and security best practices

**Estimated costs:**
- Development: $48-56/month
- Staging: $62-78/month
- Production: $155-200/month

**Deployment time:** 15-25 minutes

**Files included:**
- `main.tf` - Advanced infrastructure definition
- `variables.tf` - Environment-aware variables
- `terraform.tfvars.example` - Template for configuration
- `user_data.sh` - Dynamic environment configuration
- `README.md` - Comprehensive setup guide

## 🚀 Quick Start (5 Minutes)

### Step 1: Run the Quick Start Script

```bash
cd examples
./quick-start.sh
```

This script will:
- ✅ Check all prerequisites
- ✅ Configure AWS settings
- ✅ Create necessary key pairs
- ✅ Update configuration files
- ✅ Provide next steps

### Step 2: Start the Terraform Wrapper

```bash
cd ..
npm run dev
```

### Step 3: Open the UI

Navigate to `http://localhost:3000`

### Step 4: Test with Simple Example

1. Go to **Terraform** page
2. Select repository: `examples/aws-simple`
3. Click **Plan** to see what will be created
4. Click **Apply** to deploy the infrastructure

## 🔧 Manual Setup

If you prefer to set up manually:

### 1. Install Prerequisites

```bash
# Install Terraform
brew install terraform  # macOS
# or follow https://www.terraform.io/downloads.html

# Install security tools
curl -sSfL https://raw.githubusercontent.com/aquasecurity/tfsec/master/scripts/install.sh | sh
curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin
curl -fsSL https://raw.githubusercontent.com/infracost/infracost/master/scripts/install.sh | sh
```

### 2. Configure AWS

```bash
aws configure
# Enter your AWS credentials and region

# Create key pair
aws ec2 create-key-pair \
    --key-name terraform-wrapper-demo \
    --query 'KeyMaterial' \
    --output text > terraform-wrapper-demo.pem
chmod 400 terraform-wrapper-demo.pem
```

### 3. Deploy Example

```bash
cd examples/aws-simple
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your values
terraform init
terraform plan
terraform apply
```

## 🧪 Testing All Features

### 1. Security Scanning

**Go to Security page:**
- Select repository: `examples/aws-simple`
- Click **Full Scan**
- Review tfsec and Trivy results
- Understand security findings

**What you'll see:**
- Security score calculation
- Vulnerability details by severity
- Remediation recommendations
- Scan history

### 2. Cost Analysis

**Go to Cost page:**
- Select repository: `examples/aws-simple`
- Click **Estimate Costs**
- Review monthly cost breakdown
- Compare different configurations

**What you'll see:**
- Monthly cost estimates
- Cost breakdown by service
- Cost optimization suggestions
- Historical cost trends

### 3. Approval Workflow

**Go to Approvals page:**
- View pending approval requests
- Review deployment details
- Approve or reject changes
- Add comments and feedback

**What you'll see:**
- Approval request details
- Cost impact analysis
- Security score information
- Requester and approver details

### 4. Rollback Management

**Go to Rollback page:**
- View rollback history
- Trigger manual rollbacks
- Monitor rollback progress
- Review rollback statistics

**What you'll see:**
- Rollback status overview
- Recent rollback operations
- Success/failure rates
- Rollback triggers

## 🌍 Environment Management

### Development Environment

```bash
cd examples/aws-multi-env
echo 'environment = "development"' > terraform.tfvars
echo 'app_version = "1.0.0-dev"' >> terraform.tfvars
terraform apply
```

**Features:**
- 1-2 instances
- Basic monitoring
- 7-day backups
- No deletion protection

### Staging Environment

```bash
cd examples/aws-multi-env
echo 'environment = "staging"' > terraform.tfvars
echo 'app_version = "1.0.0-staging"' >> terraform.tfvars
terraform apply
```

**Features:**
- 2-4 instances
- Basic monitoring
- 7-day backups
- No deletion protection

### Production Environment

```bash
cd examples/aws-multi-env
echo 'environment = "production"' > terraform.tfvars
echo 'app_version = "1.0.0"' >> terraform.tfvars
terraform apply
```

**Features:**
- 3-6 instances
- Full CloudWatch monitoring
- 30-day backups
- Deletion protection enabled
- NAT Gateway for private subnets

## 🔍 What You'll Test

### Infrastructure Features

✅ **VPC and Networking**
- Multi-AZ deployment
- Public/private subnet separation
- Security group configuration
- Route table management

✅ **Compute Resources**
- EC2 instance deployment
- Auto Scaling Groups
- Load balancer configuration
- Launch template management

✅ **Database Services**
- RDS instance creation
- Multi-AZ deployment
- Backup configuration
- Security group isolation

✅ **Security Features**
- IAM roles and policies
- Encrypted storage
- Network security
- Access control

### Terraform Wrapper Features

✅ **Terraform Operations**
- Plan, apply, destroy
- State management
- Variable handling
- Output display

✅ **Security Scanning**
- tfsec integration
- Trivy vulnerability scanning
- Security score calculation
- Finding categorization

✅ **Cost Management**
- Infracost integration
- Cost estimation
- Cost comparison
- Optimization suggestions

✅ **Workflow Management**
- Approval processes
- Deployment tracking
- Rollback management
- History logging

## 🧹 Cleanup

### Using Terraform Wrapper UI

1. Go to **Terraform** page
2. Select repository and working directory
3. Click **Destroy**
4. Confirm the operation

### Using Command Line

```bash
cd examples/aws-simple  # or aws-multi-env
terraform destroy
```

**Important:** Production environments have deletion protection. Disable it first:

```bash
aws rds modify-db-instance \
    --db-instance-identifier terraform-wrapper-demo-production-db \
    --no-deletion-protection
```

## 🚨 Important Notes

### Security Considerations

- **SSH Access**: Examples use `0.0.0.0/0` for SSH access. **Change this to your IP address** for production use
- **Passwords**: Default database passwords are weak. **Change them** before production deployment
- **Key Pairs**: Keep your `.pem` files secure and never commit them to version control

### Cost Management

- **Monitoring**: Keep track of your AWS costs
- **Cleanup**: Always destroy resources when done testing
- **Estimates**: Cost estimates are approximate and may vary by region

### Best Practices

- **Start Simple**: Begin with the simple example
- **Test Thoroughly**: Verify all features work before production use
- **Document Changes**: Keep track of any modifications you make
- **Version Control**: Use Git to track infrastructure changes

## 🆘 Getting Help

### Common Issues

1. **AMI not found**: Update `ami_id` in `terraform.tfvars` for your region
2. **Permission denied**: Check AWS credentials and IAM permissions
3. **Port conflicts**: Change ports in `.env` file if needed
4. **Tool not found**: Install missing tools using the provided scripts

### Debug Commands

```bash
# Check tool versions
terraform version
tfsec --version
trivy --version
infracost --version

# Check AWS configuration
aws sts get-caller-identity
aws ec2 describe-regions

# Check Terraform state
terraform show
terraform state list
```

### Resources

- **Main README**: `../Readme.md`
- **Simple Example**: `aws-simple/README.md`
- **Multi-Env Example**: `aws-multi-env/README.md`
- **Installation Script**: `../install.sh`
- **Quick Start Script**: `./quick-start.sh`

## 🎉 Success Metrics

You'll know you're successful when you can:

✅ **Deploy infrastructure** using Terraform Wrapper UI
✅ **Run security scans** and understand the results
✅ **Analyze costs** and identify optimization opportunities
✅ **Manage approvals** through the workflow system
✅ **Handle rollbacks** when deployments fail
✅ **Deploy to different environments** with confidence
✅ **Clean up resources** to avoid unnecessary costs

## 🚀 Next Steps

After mastering these examples:

1. **Customize the infrastructure** for your specific needs
2. **Integrate with your CI/CD pipeline** using GitHub webhooks
3. **Set up monitoring and alerting** for production environments
4. **Implement backup and disaster recovery** strategies
5. **Scale the infrastructure** based on your requirements
6. **Contribute back** to the Terraform Wrapper project

---

**Happy Infrastructure Testing! 🚀**

Remember: These examples are designed to help you learn and test. Always review and customize them for your specific use case before production deployment.
