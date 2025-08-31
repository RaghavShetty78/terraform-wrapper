#!/bin/bash

# Terraform Wrapper Installation Script
# This script installs all dependencies and sets up the application

set -e

echo "🚀 Terraform Wrapper Installation Script"
echo "========================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ npm $(npm -v) detected"

# Check if Terraform is installed
if ! command -v terraform &> /dev/null; then
    echo "⚠️  Terraform is not installed or not in PATH."
    echo "   Please install Terraform: https://developer.hashicorp.com/terraform/downloads"
    echo "   Continuing with installation..."
else
    echo "✅ Terraform $(terraform version | head -n1) detected"
fi

# Check if tfsec is installed
if ! command -v tfsec &> /dev/null; then
    echo "⚠️  tfsec is not installed or not in PATH."
    echo "   Please install tfsec: https://aquasecurity.github.io/tfsec/latest/getting-started/installation/"
    echo "   Continuing with installation..."
else
    echo "✅ tfsec detected"
fi

# Check if Trivy is installed
if ! command -v trivy &> /dev/null; then
    echo "⚠️  Trivy is not installed or not in PATH."
    echo "   Please install Trivy: https://aquasecurity.github.io/trivy/latest/getting-started/installation/"
    echo "   Continuing with installation..."
else
    echo "✅ Trivy detected"
fi

# Check if Infracost is installed
if ! command -v infracost &> /dev/null; then
    echo "⚠️  Infracost is not installed or not in PATH."
    echo "   Please install Infracost: https://www.infracost.io/docs/getting_started/installation/"
    echo "   Continuing with installation..."
else
    echo "✅ Infracost detected"
fi

echo ""
echo "📦 Installing dependencies..."

# Install backend dependencies
echo "Installing backend dependencies..."
npm install

# Install frontend dependencies
echo "Installing frontend dependencies..."
cd client
npm install
cd ..

echo ""
echo "🔧 Setting up environment..."

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file from template..."
    cp env.example .env
    echo "⚠️  Please edit .env file with your configuration values"
else
    echo "✅ .env file already exists"
fi

# Create logs directory
mkdir -p logs

echo ""
echo "🏗️  Building frontend..."

# Build the React frontend
cd client
npm run build
cd ..

echo ""
echo "✅ Installation completed successfully!"
echo ""
echo "🎯 Next steps:"
echo "1. Edit .env file with your configuration"
echo "2. Start the application: npm run dev"
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "📚 Documentation: README.md"
echo "🐛 Issues: Check the console for any errors"
echo ""
echo "Happy Terraforming! 🚀"
