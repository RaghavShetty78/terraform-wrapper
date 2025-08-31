#!/bin/bash

# Terraform Wrapper Examples Quick Start Script
# This script helps you get started with the AWS examples

set -e

echo "🚀 Terraform Wrapper Examples Quick Start"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the examples directory
if [[ ! -d "aws-simple" || ! -d "aws-multi-env" ]]; then
    print_error "Please run this script from the examples directory"
    echo "Usage: cd examples && ./quick-start.sh"
    exit 1
fi

# Check prerequisites
print_status "Checking prerequisites..."

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    print_error "AWS CLI is not installed. Please install it first:"
    echo "  macOS: brew install awscli"
    echo "  Ubuntu/Debian: sudo apt-get install awscli"
    echo "  Windows: Download from https://aws.amazon.com/cli/"
    exit 1
fi

# Check if Terraform is installed
if ! command -v terraform &> /dev/null; then
    print_error "Terraform is not installed. Please install it first:"
    echo "  macOS: brew install terraform"
    echo "  Ubuntu/Debian: curl -fsSL https://apt.releases.hashicorp.com/gpg | sudo apt-key add -"
    echo "  Windows: Download from https://www.terraform.io/downloads.html"
    exit 1
fi

# Check if required tools are installed
TOOLS=("tfsec" "trivy" "infracost")
MISSING_TOOLS=()

for tool in "${TOOLS[@]}"; do
    if ! command -v $tool &> /dev/null; then
        MISSING_TOOLS+=($tool)
    fi
done

if [[ ${#MISSING_TOOLS[@]} -gt 0 ]]; then
    print_warning "Some required tools are missing: ${MISSING_TOOLS[*]}"
    echo "You can install them using the main project's install.sh script"
    echo "Or install them manually:"
    echo "  tfsec: curl -sSfL https://raw.githubusercontent.com/aquasecurity/tfsec/master/scripts/install.sh | sh"
    echo "  trivy: curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin"
    echo "  infracost: curl -fsSL https://raw.githubusercontent.com/infracost/infracost/master/scripts/install.sh | sh"
    echo ""
fi

print_success "Prerequisites check completed"

# Check AWS configuration
print_status "Checking AWS configuration..."

if ! aws sts get-caller-identity &> /dev/null; then
    print_error "AWS CLI is not configured. Please run 'aws configure' first"
    exit 1
fi

AWS_ACCOUNT=$(aws sts get-caller-identity --query 'Account' --output text)
AWS_REGION=$(aws configure get region)

print_success "AWS configured for account: $AWS_ACCOUNT in region: $AWS_REGION"

# Check if key pair exists
print_status "Checking AWS key pair..."

KEY_PAIR_NAME="terraform-wrapper-demo"
if ! aws ec2 describe-key-pairs --key-names $KEY_PAIR_NAME &> /dev/null; then
    print_warning "Key pair '$KEY_PAIR_NAME' not found. Creating one..."
    
    aws ec2 create-key-pair \
        --key-name $KEY_PAIR_NAME \
        --query 'KeyMaterial' \
        --output text > $KEY_PAIR_NAME.pem
    
    chmod 400 $KEY_PAIR_NAME.pem
    print_success "Key pair created: $KEY_PAIR_NAME.pem"
else
    print_success "Key pair '$KEY_PAIR_NAME' already exists"
fi

# Get user's IP address
print_status "Detecting your IP address..."

if command -v curl &> /dev/null; then
    USER_IP=$(curl -s https://checkip.amazonaws.com)
    print_success "Detected IP: $USER_IP"
else
    print_warning "Could not detect IP address automatically"
    read -p "Please enter your IP address: " USER_IP
fi

# Update configuration files
print_status "Updating configuration files..."

# Update simple example
if [[ -f "aws-simple/terraform.tfvars" ]]; then
    sed -i.bak "s/allowed_ssh_cidr = \"0.0.0.0\/0\"/allowed_ssh_cidr = \"$USER_IP\/32\"/" aws-simple/terraform.tfvars
    sed -i.bak "s/key_pair_name = \"\"/key_pair_name = \"$KEY_PAIR_NAME\"/" aws-simple/terraform.tfvars
    print_success "Updated aws-simple/terraform.tfvars"
fi

# Update multi-env example
if [[ -f "aws-multi-env/terraform.tfvars.example" ]]; then
    cp aws-multi-env/terraform.tfvars.example aws-multi-env/terraform.tfvars
    sed -i.bak "s/allowed_ssh_cidrs = \[\"YOUR_IP_ADDRESS\/32\"\]/allowed_ssh_cidrs = [\"$USER_IP\/32\"]/" aws-multi-env/terraform.tfvars
    sed -i.bak "s/key_pair_name = \"your-key-pair-name\"/key_pair_name = \"$KEY_PAIR_NAME\"/" aws-multi-env/terraform.tfvars
    print_success "Updated aws-multi-env/terraform.tfvars"
fi

# Create a summary
echo ""
echo "🎉 Configuration Complete!"
echo "=========================="
echo ""
echo "✅ AWS CLI configured"
echo "✅ Key pair ready: $KEY_PAIR_NAME"
echo "✅ IP address set: $USER_IP/32"
echo "✅ Configuration files updated"
echo ""
echo "🚀 Next Steps:"
echo "==============="
echo ""
echo "1. Start the Terraform Wrapper:"
echo "   cd .. && npm run dev"
echo ""
echo "2. Open the UI: http://localhost:3000"
echo ""
echo "3. Test with the simple example:"
echo "   cd aws-simple"
echo "   terraform init"
echo "   terraform plan"
echo "   terraform apply"
echo ""
echo "4. Or use the Terraform Wrapper UI:"
echo "   - Go to Terraform page"
echo "   - Select repository: examples/aws-simple"
echo "   - Run terraform plan/apply"
echo ""
echo "📚 Documentation:"
echo "================="
echo "- Simple example: aws-simple/README.md"
echo "- Multi-env example: aws-multi-env/README.md"
echo "- Main project: ../Readme.md"
echo ""
echo "⚠️  Important Notes:"
echo "===================="
echo "- Estimated cost: $25-35/month for simple example"
echo "- Remember to run 'terraform destroy' when done testing"
echo "- Keep your key pair file secure: $KEY_PAIR_NAME.pem"
echo ""
print_success "You're ready to start testing the Terraform Wrapper!"
