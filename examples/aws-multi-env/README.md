# AWS Multi-Environment Infrastructure Example

This advanced example demonstrates a production-ready AWS infrastructure setup with environment-specific configurations that you can use to test all the features of the Terraform Wrapper across different deployment stages.

## What This Example Creates

### Core Infrastructure
- **Multi-AZ VPC** with public, private, and database subnets across availability zones
- **Internet Gateway** for public internet access
- **NAT Gateway** (production only) for private subnet internet access
- **Route Tables** with proper routing configurations

### Compute & Scaling
- **Application Load Balancer** for high availability and traffic distribution
- **Launch Template** with environment-specific configurations
- **Auto Scaling Group** with configurable capacity based on environment
- **EC2 Instances** running Apache with PHP and dynamic configuration

### Database & Storage
- **RDS MySQL Database** in private subnets with environment-specific settings
- **Database Subnet Group** for multi-AZ deployment
- **Encrypted Storage** with configurable backup retention

### Security & Monitoring
- **Security Groups** with least-privilege access
- **IAM Roles** and instance profiles for EC2 instances
- **CloudWatch Alarms** (production only) for monitoring
- **Environment-specific** security configurations

## Environment-Specific Features

### 🚀 Development Environment
- **Instances**: 1-2 t3.micro
- **Storage**: 20GB RDS
- **Backups**: 7 days
- **Monitoring**: Basic
- **Protection**: No deletion protection

### 🧪 Staging Environment
- **Instances**: 2-4 t3.micro
- **Storage**: 30GB RDS
- **Backups**: 7 days
- **Monitoring**: Basic
- **Protection**: No deletion protection

### 🏭 Production Environment
- **Instances**: 3-6 t3.small
- **Storage**: 50GB RDS
- **Backups**: 30 days
- **Monitoring**: Full CloudWatch alarms
- **Protection**: Deletion protection enabled
- **NAT Gateway**: For private subnet internet access

## Prerequisites

1. **AWS CLI configured** with appropriate credentials
2. **Terraform CLI** installed (version >= 1.0)
3. **AWS Key Pair** created in your region
4. **S3 Bucket** for Terraform state (recommended for production)
5. **Terraform Wrapper** running locally

## Quick Start

### 1. Configure AWS Credentials

```bash
aws configure
# Enter your AWS Access Key ID
# Enter your AWS Secret Access Key
# Enter your default region (e.g., us-west-2)
# Enter your output format (json)
```

### 2. Create AWS Key Pair

```bash
aws ec2 create-key-pair \
    --key-name terraform-wrapper-demo \
    --query 'KeyMaterial' \
    --output text > terraform-wrapper-demo.pem

chmod 400 terraform-wrapper-demo.pem
```

### 3. Create S3 Bucket for State (Recommended)

```bash
# For production environments, create a dedicated S3 bucket
aws s3 mb s3://terraform-wrapper-state-production --region us-west-2
aws s3 mb s3://terraform-wrapper-state-staging --region us-west-2
aws s3 mb s3://terraform-wrapper-state-development --region us-west-2

# Enable versioning for state files
aws s3api put-bucket-versioning \
    --bucket terraform-wrapper-state-production \
    --versioning-configuration Status=Enabled
```

### 4. Customize Configuration

```bash
# Copy the example variables file
cp terraform.tfvars.example terraform.tfvars

# Edit the file with your values
nano terraform.tfvars
```

**Important variables to update:**
- `aws_region`: Your preferred AWS region
- `environment`: Choose from development, staging, or production
- `allowed_ssh_cidrs`: Your IP address (e.g., "203.0.113.1/32")
- `key_pair_name`: Your AWS key pair name
- `db_password`: A secure database password

### 5. Test with Terraform Wrapper

1. **Start the Terraform Wrapper:**
   ```bash
   cd /path/to/terraform-wrapper
   npm run dev
   ```

2. **Open the UI:** Navigate to `http://localhost:3000`

3. **Use the Terraform Operations page:**
   - Repository: Select or enter the path to this example
   - Working Directory: `examples/aws-multi-env`
   - Variables: The system will automatically detect variables from `terraform.tfvars`

4. **Run Security Scan:**
   - Go to Security page
   - Select repository: `examples/aws-multi-env`
   - Run "Full Scan" to test tfsec and Trivy

5. **Analyze Costs:**
   - Go to Cost page
   - Select repository: `examples/aws-multi-env`
   - Run cost estimation with Infracost

6. **Plan and Apply:**
   - Go to Terraform page
   - Run `terraform plan` to see what will be created
   - Run `terraform apply` to create the infrastructure

## Environment Deployment Examples

### Deploy to Development

```bash
cd examples/aws-multi-env

# Set environment variables
export TF_VAR_environment=development
export TF_VAR_app_version=1.0.0-dev

# Or edit terraform.tfvars
echo 'environment = "development"' > terraform.tfvars
echo 'app_version = "1.0.0-dev"' >> terraform.tfvars

# Deploy
terraform init
terraform plan
terraform apply
```

### Deploy to Staging

```bash
cd examples/aws-multi-env

# Set environment variables
export TF_VAR_environment=staging
export TF_VAR_app_version=1.0.0-staging

# Or edit terraform.tfvars
echo 'environment = "staging"' > terraform.tfvars
echo 'app_version = "1.0.0-staging"' >> terraform.tfvars

# Deploy
terraform init
terraform plan
terraform apply
```

### Deploy to Production

```bash
cd examples/aws-multi-env

# Set environment variables
export TF_VAR_environment=production
export TF_VAR_app_version=1.0.0

# Or edit terraform.tfvars
echo 'environment = "production"' > terraform.tfvars
echo 'app_version = "1.0.0"' >> terraform.tfvars

# Deploy
terraform init
terraform plan
terraform apply
```

## Testing the Infrastructure

### 1. Check Application Load Balancer

After successful deployment, you'll get the ALB DNS name. Visit:
- `http://YOUR_ALB_DNS_NAME/` - Main demo page
- `http://YOUR_ALB_DNS_NAME/health.php` - Health check endpoint

### 2. Test Auto Scaling

```bash
# Check Auto Scaling Group
aws autoscaling describe-auto-scaling-groups \
    --auto-scaling-group-names terraform-wrapper-demo-development-asg

# Test scaling (optional)
aws autoscaling set-desired-capacity \
    --auto-scaling-group-name terraform-wrapper-demo-development-asg \
    --desired-capacity 3
```

### 3. Connect to Database

```bash
# Get RDS endpoint
aws rds describe-db-instances \
    --db-instance-identifier terraform-wrapper-demo-development-db \
    --query 'DBInstances[0].Endpoint.Address' \
    --output text

# Connect from EC2 instance
ssh -i terraform-wrapper-demo.pem ec2-user@YOUR_EC2_PRIVATE_IP
mysql -h YOUR_RDS_ENDPOINT -u admin -p
```

### 4. Test Security Features

- **tfsec**: Will identify security best practices
- **Trivy**: Will scan for vulnerabilities
- **Infracost**: Will show estimated monthly costs

## Cost Estimation by Environment

### Development Environment
- **EC2 t3.micro (1-2)**: ~$8-16/month
- **RDS db.t3.micro (20GB)**: ~$15/month
- **ALB**: ~$20/month
- **Data Transfer**: ~$5/month
- **Total**: ~$48-56/month

### Staging Environment
- **EC2 t3.micro (2-4)**: ~$16-32/month
- **RDS db.t3.micro (30GB)**: ~$18/month
- **ALB**: ~$20/month
- **Data Transfer**: ~$8/month
- **Total**: ~$62-78/month

### Production Environment
- **EC2 t3.small (3-6)**: ~$45-90/month
- **RDS db.t3.small (50GB)**: ~$30/month
- **ALB**: ~$20/month
- **NAT Gateway**: ~$45/month
- **Data Transfer**: ~$15/month
- **Total**: ~$155-200/month

## Advanced Features

### 1. Environment-Specific Configurations

The example automatically adjusts resources based on the environment:
- Instance types and counts
- Storage sizes
- Backup retention
- Monitoring levels
- Security settings

### 2. Multi-AZ Deployment

- Subnets spread across multiple availability zones
- RDS with multi-AZ option
- Auto Scaling Group across zones
- Load balancer health checks

### 3. Security Best Practices

- Private subnets for application servers
- Database in dedicated subnets
- Security groups with minimal access
- IAM roles for EC2 instances
- Encrypted storage

### 4. Monitoring and Alerts

- CloudWatch metrics collection
- CPU and memory alarms (production)
- Auto Scaling metrics
- RDS performance insights

## Cleanup

### Option 1: Using Terraform Wrapper UI
1. Go to Terraform page
2. Select the repository and working directory
3. Run `terraform destroy`

### Option 2: Using Command Line
```bash
cd examples/aws-multi-env
terraform destroy
```

**Note**: Production environments have deletion protection enabled. You'll need to disable it first:
```bash
aws rds modify-db-instance \
    --db-instance-identifier terraform-wrapper-demo-production-db \
    --no-deletion-protection
```

## Troubleshooting

### Common Issues

1. **AMI not found**: Update `ami_id` in `terraform.tfvars` for your region
2. **Key pair not found**: Ensure the key pair exists in your region
3. **Permission denied**: Check AWS credentials and IAM permissions
4. **VPC limit exceeded**: Delete unused VPCs or request limit increase
5. **S3 bucket not found**: Create the S3 bucket for state storage

### Debug Commands

```bash
# Check Terraform state
terraform show

# Check AWS resources
aws ec2 describe-instances --filters "Name=tag:Project,Values=terraform-wrapper-demo"
aws rds describe-db-instances --db-instance-identifier terraform-wrapper-demo-development-db
aws autoscaling describe-auto-scaling-groups --auto-scaling-group-names terraform-wrapper-demo-development-asg

# Check security groups
aws ec2 describe-security-groups --filters "Name=group-name,Values=*terraform-wrapper-demo*"

# Check load balancer
aws elbv2 describe-load-balancers --names terraform-wrapper-demo-development-alb
```

## Next Steps

After successfully deploying this example:

1. **Explore the Terraform Wrapper UI** to understand all features
2. **Test different environments** by changing the environment variable
3. **Modify the infrastructure** by editing the Terraform files
4. **Test the approval workflow** by making changes
5. **Practice rollback scenarios** to understand the rollback process
6. **Integrate with your CI/CD pipeline** using GitHub webhooks
7. **Customize the configurations** for your specific needs

## Support

If you encounter issues:
1. Check the Terraform Wrapper logs
2. Verify AWS credentials and permissions
3. Ensure all prerequisites are met
4. Review the main project README for detailed setup instructions
5. Check the simple example first to ensure basic functionality works
