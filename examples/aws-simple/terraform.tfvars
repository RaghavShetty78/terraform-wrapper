# AWS Configuration
aws_region = "us-west-2"

# Project Configuration
project_name = "terraform-wrapper-demo"
environment  = "development"

# Network Configuration
vpc_cidr             = "10.0.0.0/16"
public_subnet_cidr   = "10.0.1.0/24"
private_subnet_cidr  = "10.0.2.0/24"
allowed_ssh_cidr     = "0.0.0.0/0"  # WARNING: Change this to your IP address for security

# EC2 Configuration
ami_id         = "ami-0c7217cdde317cfec"  # Amazon Linux 2023 in us-west-2
instance_type  = "t3.micro"
key_pair_name  = ""  # TODO: Add your AWS key pair name here
root_volume_size = 20

# RDS Configuration
db_instance_class        = "db.t3.micro"
db_allocated_storage     = 20
db_max_allocated_storage = 100
db_name                  = "appdb"
db_username              = "admin"
db_password              = "ChangeMe123!"  # TODO: Change this to a secure password

# IMPORTANT: Before running terraform apply:
# 1. Update allowed_ssh_cidr with your IP address (e.g., "203.0.113.1/32")
# 2. Set key_pair_name to your AWS key pair name
# 3. Change db_password to a secure password
# 4. Verify aws_region matches your preferred region
