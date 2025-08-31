const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client/build')));

// Simple in-memory storage
const repositories = new Map();
const operations = [];

// Routes
app.get('/api/repositories', (req, res) => {
  res.json(Array.from(repositories.values()));
});

app.post('/api/repositories', (req, res) => {
  const { name, url, branch, workingDir } = req.body;
  
  if (!name || !url || !branch || !workingDir) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  const repo = {
    id: Date.now().toString(),
    name,
    url,
    branch,
    workingDir,
    createdAt: new Date().toISOString(),
    lastOperation: null
  };
  
  repositories.set(repo.id, repo);
  res.json(repo);
});

app.delete('/api/repositories/:id', (req, res) => {
  const { id } = req.params;
  if (repositories.has(id)) {
    repositories.delete(id);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Repository not found' });
  }
});

app.post('/api/terraform/plan', (req, res) => {
  const { repoId } = req.body;
  const repo = repositories.get(repoId);
  
  if (!repo) {
    return res.status(404).json({ error: 'Repository not found' });
  }
  
  // Simulate Terraform plan
  const operation = {
    id: Date.now().toString(),
    type: 'plan',
    repoId,
    status: 'running',
    startedAt: new Date().toISOString(),
    output: null
  };
  
  operations.push(operation);
  
  // Simulate completion after 2 seconds
  setTimeout(() => {
    operation.status = 'completed';
    operation.output = `Plan completed for ${repo.name}\n+ 3 resources to add\n+ 0 resources to change\n+ 0 resources to destroy`;
    operation.completedAt = new Date().toISOString();
    
    repo.lastOperation = operation;
  }, 2000);
  
  res.json(operation);
});

app.post('/api/terraform/apply', (req, res) => {
  const { repoId } = req.body;
  const repo = repositories.get(repoId);
  
  if (!repo) {
    return res.status(404).json({ error: 'Repository not found' });
  }
  
  const operation = {
    id: Date.now().toString(),
    type: 'apply',
    repoId,
    status: 'running',
    startedAt: new Date().toISOString(),
    output: null
  };
  
  operations.push(operation);
  
  setTimeout(() => {
    operation.status = 'completed';
    operation.output = `Apply completed for ${repo.name}\n✓ 3 resources created successfully`;
    operation.completedAt = new Date().toISOString();
    
    repo.lastOperation = operation;
  }, 3000);
  
  res.json(operation);
});

app.post('/api/security/scan', (req, res) => {
  const { repoId } = req.body;
  const repo = repositories.get(repoId);
  
  if (!repo) {
    return res.status(404).json({ error: 'Repository not found' });
  }
  
  const operation = {
    id: Date.now().toString(),
    type: 'security_scan',
    repoId,
    status: 'running',
    startedAt: new Date().toISOString(),
    output: null
  };
  
  operations.push(operation);
  
  setTimeout(() => {
    operation.status = 'completed';
    operation.output = `Security scan completed for ${repo.name}\n✓ No critical vulnerabilities found\n⚠️  2 medium severity warnings`;
    operation.completedAt = new Date().toISOString();
    
    repo.lastOperation = operation;
  }, 1500);
  
  res.json(operation);
});

app.post('/api/cost/estimate', (req, res) => {
  const { repoId } = req.body;
  const repo = repositories.get(repoId);
  
  if (!repo) {
    return res.status(404).json({ error: 'Repository not found' });
  }
  
  const operation = {
    id: Date.now().toString(),
    type: 'cost_estimate',
    repoId,
    status: 'running',
    startedAt: new Date().toISOString(),
    output: null
  };
  
  operations.push(operation);
  
  setTimeout(() => {
    operation.status = 'completed';
    operation.output = `Cost estimate for ${repo.name}:\nMonthly: $45.20\nHourly: $0.062\nResources: 3`;
    operation.completedAt = new Date().toISOString();
    
    repo.lastOperation = operation;
  }, 1000);
  
  res.json(operation);
});

app.get('/api/operations', (req, res) => {
  res.json(operations.slice(-20).reverse()); // Last 20 operations
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Catch-all for React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Simple Terraform Wrapper running on port ${PORT}`);
});
