#!/bin/bash

# Update system packages
yum update -y

# Install Apache and PHP
yum install -y httpd php php-mysqlnd

# Start and enable Apache
systemctl start httpd
systemctl enable httpd

# Create a simple PHP info page
cat > /var/www/html/index.php << 'EOF'
<!DOCTYPE html>
<html>
<head>
    <title>Terraform Wrapper Demo</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #2563eb; text-align: center; }
        .info { background: #f8fafc; padding: 20px; border-radius: 5px; margin: 20px 0; }
        .status { color: #059669; font-weight: bold; }
        .warning { color: #d97706; font-weight: bold; }
        pre { background: #1e293b; color: #e2e8f0; padding: 15px; border-radius: 5px; overflow-x: auto; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🚀 Terraform Wrapper Demo</h1>
        
        <div class="info">
            <h2>Instance Information</h2>
            <p><strong>Instance ID:</strong> <?php echo $_SERVER['SERVER_NAME']; ?></p>
            <p><strong>Region:</strong> <?php echo $_SERVER['HTTP_HOST']; ?></p>
            <p><strong>Status:</strong> <span class="status">✅ Running Successfully</span></p>
        </div>
        
        <div class="info">
            <h2>What This Demo Shows</h2>
            <ul>
                <li>✅ VPC and Subnet Creation</li>
                <li>✅ Security Group Configuration</li>
                <li>✅ EC2 Instance Deployment</li>
                <li>✅ RDS Database Setup</li>
                <li>✅ Network Security</li>
                <li>✅ Resource Tagging</li>
            </ul>
        </div>
        
        <div class="info">
            <h2>Next Steps</h2>
            <p>Use the Terraform Wrapper UI to:</p>
            <ul>
                <li>🔍 Run security scans with tfsec and Trivy</li>
                <li>💰 Analyze costs with Infracost</li>
                <li>📋 Review and approve changes</li>
                <li>🔄 Manage rollbacks if needed</li>
            </ul>
        </div>
        
        <div class="info">
            <h2>PHP Information</h2>
            <pre><?php phpinfo(); ?></pre>
        </div>
    </div>
</body>
</html>
EOF

# Set proper permissions
chown -R apache:apache /var/www/html
chmod -R 755 /var/www/html

# Create a health check endpoint
cat > /var/www/html/health.php << 'EOF'
<?php
header('Content-Type: application/json');
echo json_encode([
    'status' => 'healthy',
    'timestamp' => date('c'),
    'instance_id' => $_SERVER['SERVER_NAME'],
    'service' => 'terraform-wrapper-demo'
]);
EOF

# Configure Apache to handle PHP files
echo "AddType application/x-httpd-php .php" >> /etc/httpd/conf/httpd.conf

# Restart Apache to apply changes
systemctl restart httpd

# Log the completion
echo "User data script completed at $(date)" >> /var/log/user-data.log
