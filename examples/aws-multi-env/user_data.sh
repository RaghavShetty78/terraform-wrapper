#!/bin/bash

# Update system packages
yum update -y

# Install Apache, PHP, and MySQL client
yum install -y httpd php php-mysqlnd mysql

# Start and enable Apache
systemctl start httpd
systemctl enable httpd

# Create environment-specific configuration
cat > /var/www/html/config.php << 'EOF'
<?php
$config = [
    'environment' => '${environment}',
    'project_name' => '${project_name}',
    'app_version' => '${app_version}',
    'deployed_at' => date('c'),
    'instance_id' => $_SERVER['SERVER_NAME'] ?? 'unknown'
];
?>
EOF

# Create a dynamic demo page
cat > /var/www/html/index.php << 'EOF'
<?php
require_once 'config.php';
?>
<!DOCTYPE html>
<html>
<head>
    <title>Terraform Wrapper Multi-Env Demo</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
        .container { max-width: 900px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #2563eb; text-align: center; }
        .info { background: #f8fafc; padding: 20px; border-radius: 5px; margin: 20px 0; }
        .status { color: #059669; font-weight: bold; }
        .warning { color: #d97706; font-weight: bold; }
        .error { color: #dc2626; font-weight: bold; }
        .env-badge { display: inline-block; padding: 5px 15px; border-radius: 20px; color: white; font-weight: bold; margin-left: 10px; }
        .env-dev { background: #059669; }
        .env-staging { background: #d97706; }
        .env-production { background: #dc2626; }
        pre { background: #1e293b; color: #e2e8f0; padding: 15px; border-radius: 5px; overflow-x: auto; }
        .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0; }
        .metric { background: #f1f5f9; padding: 20px; border-radius: 8px; text-align: center; }
        .metric-value { font-size: 2em; font-weight: bold; color: #2563eb; }
        .metric-label { color: #64748b; margin-top: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🚀 Terraform Wrapper Multi-Environment Demo</h1>
        
        <div class="info">
            <h2>Environment Information</h2>
            <p><strong>Environment:</strong> 
                <span class="env-badge env-<?php echo strtolower($config['environment']); ?>">
                    <?php echo strtoupper($config['environment']); ?>
                </span>
            </p>
            <p><strong>Project:</strong> <?php echo htmlspecialchars($config['project_name']); ?></p>
            <p><strong>Version:</strong> <?php echo htmlspecialchars($config['app_version']); ?></p>
            <p><strong>Instance ID:</strong> <?php echo htmlspecialchars($config['instance_id']); ?></p>
            <p><strong>Deployed:</strong> <?php echo htmlspecialchars($config['deployed_at']); ?></p>
            <p><strong>Status:</strong> <span class="status">✅ Running Successfully</span></p>
        </div>
        
        <div class="metrics">
            <div class="metric">
                <div class="metric-value"><?php echo $config['environment'] === 'production' ? '3' : ($config['environment'] === 'staging' ? '2' : '1'); ?></div>
                <div class="metric-label">Instances</div>
            </div>
            <div class="metric">
                <div class="metric-value"><?php echo $config['environment'] === 'production' ? 'High' : ($config['environment'] === 'staging' ? 'Medium' : 'Low'); ?></div>
                <div class="metric-label">Availability</div>
            </div>
            <div class="metric">
                <div class="metric-value"><?php echo $config['environment'] === 'production' ? '30' : '7'; ?></div>
                <div class="metric-label">Backup Days</div>
            </div>
            <div class="metric">
                <div class="metric-value"><?php echo $config['environment'] === 'production' ? 'Yes' : 'No'; ?></div>
                <div class="metric-label">Deletion Protection</div>
            </div>
        </div>
        
        <div class="info">
            <h2>What This Demo Shows</h2>
            <ul>
                <li>✅ Multi-AZ VPC with public, private, and database subnets</li>
                <li>✅ Application Load Balancer for high availability</li>
                <li>✅ Auto Scaling Group with launch templates</li>
                <li>✅ Environment-specific configurations</li>
                <li>✅ Production-grade security and monitoring</li>
                <li>✅ CloudWatch alarms and metrics</li>
                <li>✅ IAM roles and security best practices</li>
            </ul>
        </div>
        
        <div class="info">
            <h2>Environment Features</h2>
            <?php if ($config['environment'] === 'production'): ?>
                <p><strong>Production Environment:</strong></p>
                <ul>
                    <li>🔒 Deletion protection enabled</li>
                    <li>📊 CloudWatch monitoring and alarms</li>
                    <li>🔄 30-day backup retention</li>
                    <li>🚀 Auto-scaling with 3-6 instances</li>
                    <li>💾 Enhanced RDS instance (t3.small)</li>
                </ul>
            <?php elseif ($config['environment'] === 'staging'): ?>
                <p><strong>Staging Environment:</strong></p>
                <ul>
                    <li>🔒 Moderate security settings</li>
                    <li>📊 Basic monitoring</li>
                    <li>🔄 7-day backup retention</li>
                    <li>🚀 Auto-scaling with 2-4 instances</li>
                    <li>💾 Standard RDS instance (t3.micro)</li>
                </ul>
            <?php else: ?>
                <p><strong>Development Environment:</strong></p>
                <ul>
                    <li>🔒 Basic security settings</li>
                    <li>📊 Minimal monitoring</li>
                    <li>🔄 7-day backup retention</li>
                    <li>🚀 Auto-scaling with 1-2 instances</li>
                    <li>💾 Standard RDS instance (t3.micro)</li>
                </ul>
            <?php endif; ?>
        </div>
        
        <div class="info">
            <h2>Next Steps</h2>
            <p>Use the Terraform Wrapper UI to:</p>
            <ul>
                <li>🔍 Run security scans with tfsec and Trivy</li>
                <li>💰 Analyze costs with Infracost</li>
                <li>📋 Review and approve changes</li>
                <li>🔄 Manage rollbacks if needed</li>
                <li>🌍 Deploy to different environments</li>
                <li>📊 Monitor infrastructure health</li>
            </ul>
        </div>
        
        <div class="info">
            <h2>Configuration Details</h2>
            <pre><?php echo json_encode($config, JSON_PRETTY_PRINT); ?></pre>
        </div>
    </div>
</body>
</html>
EOF

# Create a health check endpoint
cat > /var/www/html/health.php << 'EOF'
<?php
require_once 'config.php';
header('Content-Type: application/json');

$health = [
    'status' => 'healthy',
    'timestamp' => date('c'),
    'instance_id' => $config['instance_id'],
    'environment' => $config['environment'],
    'project' => $config['project_name'],
    'version' => $config['app_version'],
    'service' => 'terraform-wrapper-multi-env-demo',
    'checks' => [
        'apache' => 'running',
        'php' => 'available',
        'config' => 'loaded'
    ]
];

echo json_encode($health, JSON_PRETTY_PRINT);
EOF

# Create environment-specific configuration files
mkdir -p /etc/terraform-wrapper

cat > /etc/terraform-wrapper/environment.conf << 'EOF'
ENVIRONMENT=${environment}
PROJECT_NAME=${project_name}
APP_VERSION=${app_version}
DEPLOYMENT_DATE=$(date)
EOF

# Set proper permissions
chown -R apache:apache /var/www/html
chmod -R 755 /var/www/html
chmod 644 /etc/terraform-wrapper/environment.conf

# Configure Apache to handle PHP files
echo "AddType application/x-httpd-php .php" >> /etc/httpd/conf/httpd.conf

# Restart Apache to apply changes
systemctl restart httpd

# Log the completion
echo "User data script completed for ${environment} environment at $(date)" >> /var/log/user-data.log
echo "Environment: ${environment}" >> /var/log/user-data.log
echo "Project: ${project_name}" >> /var/log/user-data.log
echo "Version: ${app_version}" >> /var/log/user-data.log
