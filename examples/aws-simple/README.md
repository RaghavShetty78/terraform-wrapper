# AWS Simple Infrastructure Example

This example demonstrates a basic AWS infrastructure setup that you can use to test all the features of the Terraform Wrapper.

## What This Example Creates

- **VPC** with public and private subnets
- **Internet Gateway** for public internet access
- **Security Groups** for web and database access
- **EC2 Instance** running Apache with PHP
- **RDS MySQL Database** in a private subnet
- **Proper networking** with route tables and associations

## Prerequisites

1. **AWS CLI configured** with appropriate credentials
2. **Terraform CLI** installed (version >= 1.0)
3. **AWS Key Pair** created in your region
4. **Terraform Wrapper** running locally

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

### 3. Customize Configuration

```bash
# Copy the example variables file
cp terraform.tfvars.example terraform.tfvars

# Edit the file with your values
nano terraform.tfvars
```

**Important variables to update:**
- `aws_region`: Your preferred AWS region
- `allowed_ssh_cidr`: Your IP address (e.g., "203.0.113.1/32")
- `key_pair_name`: Your AWS key pair name
- `db_password`: A secure database password

### 4. Test with Terraform Wrapper

1. **Start the Terraform Wrapper:**
   ```bash
   cd /path/to/terraform-wrapper
   npm run dev
   ```

2. **Open the UI:** Navigate to `http://localhost:3000`

3. **Use the Terraform Operations page:**
   - Repository: Select or enter the path to this example
   - Working Directory: `examples/aws-simple`
   - Variables: The system will automatically detect variables from `terraform.tfvars`

4. **Run Security Scan:**
   - Go to Security page
   - Select repository: `examples/aws-simple`
   - Run "Full Scan" to test tfsec and Trivy

5. **Analyze Costs:**
   - Go to Cost page
   - Select repository: `examples/aws-simple`
   - Run cost estimation with Infracost

6. **Plan and Apply:**
   - Go to Terraform page
   - Run `terraform plan` to see what will be created
   - Run `terraform apply` to create the infrastructure

## Testing the Infrastructure

### 1. Check EC2 Instance

After successful deployment, you'll get the public IP of your EC2 instance. Visit:
- `http://YOUR_EC2_PUBLIC_IP/` - Main demo page
- `http://YOUR_EC2_PUBLIC_IP/health.php` - Health check endpoint

### 2. Connect to Database

The RDS instance will be in a private subnet. You can connect from the EC2 instance:

```bash
# SSH to your EC2 instance
ssh -i terraform-wrapper-demo.pem ec2-user@YOUR_EC2_PUBLIC_IP

# Install MySQL client
sudo yum install -y mysql

# Connect to RDS
mysql -h YOUR_RDS_ENDPOINT -u admin -p
```

### 3. Test Security Features

- **tfsec**: Will identify security best practices
- **Trivy**: Will scan for vulnerabilities
- **Infracost**: Will show estimated monthly costs

## Cleanup

### Option 1: Using Terraform Wrapper UI
1. Go to Terraform page
2. Select the repository and working directory
3. Run `terraform destroy`

### Option 2: Using Command Line
```bash
cd examples/aws-simple
terraform destroy
```

## Cost Estimation

This example creates resources that will incur costs:
- **EC2 t3.micro**: ~$8-10/month
- **RDS db.t3.micro**: ~$15-20/month
- **Data Transfer**: Minimal for testing
- **Storage**: ~$2-3/month

**Total estimated cost: $25-35/month**

## Security Notes

- The example includes security groups with minimal required access
- Database is in a private subnet
- SSH access is restricted to your IP address
- All resources are properly tagged
- Storage encryption is enabled

## Troubleshooting

### Common Issues

1. **AMI not found**: Update `ami_id` in `terraform.tfvars` for your region
2. **Key pair not found**: Ensure the key pair exists in your region
3. **Permission denied**: Check AWS credentials and IAM permissions
4. **VPC limit exceeded**: Delete unused VPCs or request limit increase

### Debug Commands

```bash
# Check Terraform state
terraform show

# Check AWS resources
aws ec2 describe-instances --filters "Name=tag:Project,Values=terraform-wrapper-demo"
aws rds describe-db-instances --db-instance-identifier terraform-wrapper-demo-db

# Check security groups
aws ec2 describe-security-groups --filters "Name=group-name,Values=*terraform-wrapper-demo*"
```

## Next Steps

After successfully deploying this example:

1. **Explore the Terraform Wrapper UI** to understand all features
2. **Modify the infrastructure** by editing the Terraform files
3. **Test the approval workflow** by making changes
4. **Practice rollback scenarios** to understand the rollback process
5. **Integrate with your CI/CD pipeline** using GitHub webhooks

## Support

If you encounter issues:
1. Check the Terraform Wrapper logs
2. Verify AWS credentials and permissions
3. Ensure all prerequisites are met
4. Review the main project README for detailed setup instructions
