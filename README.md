# Terraform Wrapper

A comprehensive web-based UI wrapper for Terraform operations with integrated security scanning, cost analysis, approval workflows, and automated rollback capabilities.

## Features

### 🔒 Security & Compliance
- **TF Scan**: Integrated tfsec and Trivy security scanning
- **Vulnerability Detection**: Automated security checks on infrastructure code

### 📋 CI/CD Pipeline
- **TF Plan**: Automated planning on Pull Requests
- **TF Apply**: Approval-based deployment with merge to master
- **PR Integration**: Seamless GitHub/GitLab integration

### 💰 Cost Management
- **Infracost Integration**: Real-time infrastructure cost estimation
- **Cost Analysis**: Before/after cost comparisons

### 🚀 Deployment & Rollback
- **Approval Workflow**: Multi-stage approval process
- **Automated Rollback**: Instant rollback on deployment failures
- **Stable State Management**: Track and restore to last known good state

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web UI       │    │   Backend API   │    │   Terraform     │
│   (React)      │◄──►│   (Node.js)     │◄──►│   Operations    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   GitHub       │    │   Security      │    │   Cost          │
│   Integration  │    │   Tools         │    │   Analysis      │
│   (Webhooks)   │    │   (tfsec/trivy) │    │   (infracost)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Quick Start

### Option 1: Automated Installation (Recommended)

1. **Run the automated installation script:**
   ```bash
   chmod +x install.sh
   ./install.sh
   ```

2. **Set up environment variables:**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Start the application:**
   ```bash
   npm run dev
   ```

4. **Access the UI:**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

### Option 2: Manual Installation

1. **Install dependencies:**
   ```bash
   npm run install-all
   ```

2. **Set up environment variables:**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Start the application:**
   ```bash
   npm run dev
   ```

4. **Access the UI:**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

## Prerequisites

- Node.js 18+
- Terraform CLI
- tfsec
- Trivy
- Infracost
- Git repository with Terraform code

## AWS Examples

This project includes comprehensive AWS Terraform examples to test all features:

### 🚀 Simple Example (`examples/aws-simple/`)
- **Perfect for beginners** and initial testing
- Creates VPC, EC2 instance, and RDS database
- Estimated cost: **$25-35/month**
- **Quick to deploy** and test basic functionality

### 🏗️ Multi-Environment Example (`examples/aws-multi-env/`)
- **Production-ready infrastructure** with environment-specific configurations
- Multi-AZ deployment with Auto Scaling Groups
- Application Load Balancer and advanced networking
- **Environment-specific costs:**
  - Development: $48-56/month
  - Staging: $62-78/month
  - Production: $155-200/month

### 📋 Example Usage

1. **Start with the simple example** to test basic features
2. **Move to multi-environment** for advanced testing
3. **Use the Terraform Wrapper UI** to manage deployments
4. **Test all features** including security scans, cost analysis, and rollbacks

See individual example READMEs for detailed setup instructions.

## Comprehensive Setup Guide

### 1. Install Required Tools

#### Install Terraform CLI
```bash
# macOS
brew install terraform

# Ubuntu/Debian
curl -fsSL https://apt.releases.hashicorp.com/gpg | sudo apt-key add -
sudo apt-add-repository "deb [arch=amd64] https://apt.releases.hashicorp.com $(lsb_release -cs) main"
sudo apt-get update && sudo apt-get install terraform

# Windows
# Download from https://www.terraform.io/downloads.html
```

#### Install Security Tools
```bash
# Install tfsec
curl -sSfL https://raw.githubusercontent.com/aquasecurity/tfsec/master/scripts/install.sh | sh

# Install Trivy
curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin

# Install Infracost
curl -fsSL https://raw.githubusercontent.com/infracost/infracost/master/scripts/install.sh | sh
```

#### Install Node.js
```bash
# macOS
brew install node

# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Windows
# Download from https://nodejs.org/
```

### 2. Configure AWS

#### Set up AWS CLI
```bash
aws configure
# Enter your AWS Access Key ID
# Enter your AWS Secret Access Key
# Enter your default region (e.g., us-west-2)
# Enter your output format (json)
```

#### Create AWS Key Pair
```bash
aws ec2 create-key-pair \
    --key-name terraform-wrapper-demo \
    --query 'KeyMaterial' \
    --output text > terraform-wrapper-demo.pem

chmod 400 terraform-wrapper-demo.pem
```

#### Verify Permissions
Ensure your AWS user/role has the following permissions:
- EC2: Full access
- VPC: Full access
- RDS: Full access
- IAM: Create roles and policies
- S3: Create buckets (for state storage)

### 3. Deploy Examples

#### Simple Example (Recommended for First Time)
```bash
cd examples/aws-simple
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your values
terraform init
terraform plan
terraform apply
```

#### Multi-Environment Example
```bash
cd examples/aws-multi-env
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your values
terraform init
terraform plan
terraform apply
```

### 4. Test with Terraform Wrapper

1. **Start the wrapper:**
   ```bash
   cd /path/to/terraform-wrapper
   npm run dev
   ```

2. **Open the UI:** Navigate to `http://localhost:3000`

3. **Test features:**
   - **Terraform Operations:** Plan, apply, destroy
   - **Security Scanning:** Run tfsec and Trivy scans
   - **Cost Analysis:** Estimate costs with Infracost
   - **Approval Workflow:** Test approval processes
   - **Rollback Management:** Practice rollback scenarios

### 5. Cleanup

#### Using Terraform Wrapper UI
1. Go to Terraform page
2. Select repository and working directory
3. Run `terraform destroy`

#### Using Command Line
```bash
cd examples/aws-simple  # or aws-multi-env
terraform destroy
```

## Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
GITHUB_TOKEN=your_github_token
GITHUB_WEBHOOK_SECRET=your_webhook_secret
TERRAFORM_PATH=/usr/local/bin/terraform
TFSEC_PATH=/usr/local/bin/tfsec
TRIVY_PATH=/usr/local/bin/trivy
INFRACOST_PATH=/usr/local/bin/infracost
```

## Usage

1. **Connect Repository**: Link your GitHub/GitLab repository
2. **Configure Pipeline**: Set up security thresholds and approval rules
3. **Monitor Operations**: Watch real-time execution in the web UI
4. **Manage Approvals**: Handle deployment approvals through the interface
5. **Track Costs**: Monitor infrastructure cost changes
6. **Handle Rollbacks**: Manage failed deployments and rollbacks

## Security Features

- Role-based access control
- Audit logging
- Secure credential management
- Webhook signature verification
- Environment isolation

## Troubleshooting

### Common Issues

#### Installation Problems
- **Node.js version**: Ensure you have Node.js 18+ installed
- **Permission denied**: Use `sudo` for global installations or fix npm permissions
- **Port conflicts**: Change ports in `.env` file if 3000 or 5000 are in use

#### AWS Configuration Issues
- **Credentials not found**: Run `aws configure` to set up credentials
- **Permission denied**: Check IAM permissions for your user/role
- **Region not found**: Verify the region exists and you have access

#### Terraform Issues
- **State locked**: Check if another process is using the state
- **Provider not found**: Run `terraform init` to download providers
- **Variable not set**: Ensure all required variables are defined in `terraform.tfvars`

#### Security Tool Issues
- **tfsec not found**: Install tfsec using the provided installation script
- **Trivy not found**: Install Trivy using the provided installation script
- **Infracost not found**: Install Infracost using the provided installation script

### Getting Help

1. **Check logs**: Review server and client console output
2. **Verify prerequisites**: Ensure all tools are installed and configured
3. **Test examples**: Start with the simple example to verify basic functionality
4. **Check permissions**: Verify AWS credentials and permissions
5. **Review configuration**: Ensure `.env` file is properly configured

### Debug Commands

```bash
# Check tool versions
terraform version
tfsec --version
trivy --version
infracost --version
node --version
npm --version

# Check AWS configuration
aws sts get-caller-identity
aws ec2 describe-regions

# Check Terraform state
terraform show
terraform state list

# Check server logs
npm run server
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details
