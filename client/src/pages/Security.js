import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Play,
  Download,
  RefreshCw,
  Eye,
  Clock,
  TrendingUp,
  TrendingDown,
  GitPullRequest,
  ExternalLink,
  Filter,
  Search
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { useWebSocket } from '../hooks/useWebSocket';

const Security = () => {
  const [selectedRepository, setSelectedRepository] = useState('');
  const [scanType, setScanType] = useState('both');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResults, setScanResults] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);
  const [vulnerabilities, setVulnerabilities] = useState([]);
  const [securityTrends, setSecurityTrends] = useState([]);
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVulnerability, setSelectedVulnerability] = useState(null);

  const { lastMessage, isConnected } = useWebSocket();

  const repositories = [
    { id: '1', name: 'infra/production', lastScan: '2 hours ago', score: 94, environment: 'production' },
    { id: '2', name: 'infra/staging', lastScan: '1 day ago', score: 87, environment: 'staging' },
    { id: '3', name: 'infra/dev', lastScan: '3 days ago', score: 92, environment: 'development' },
    { id: '4', name: 'examples/aws-simple', lastScan: '5 minutes ago', score: 78, environment: 'development' },
    { id: '5', name: 'examples/aws-multi-env', lastScan: '1 hour ago', score: 89, environment: 'development' }
  ];

  const scanTypes = [
    { id: 'both', name: 'Full Scan', description: 'tfsec + Trivy', icon: Shield },
    { id: 'tfsec', name: 'tfsec Only', description: 'Infrastructure security', icon: Shield },
    { id: 'trivy', name: 'Trivy Only', description: 'Vulnerability scan', icon: AlertTriangle }
  ];

  useEffect(() => {
    // Initialize with mock data
    initializeMockData();
    
    // Listen for real-time security updates
    if (lastMessage) {
      const data = JSON.parse(lastMessage);
      if (data.type === 'security_scan') {
        handleSecurityUpdate(data);
      }
    }
  }, [lastMessage]);

  const initializeMockData = () => {
    // Mock vulnerabilities
    const mockVulnerabilities = [
      {
        id: '1',
        title: 'S3 Bucket Public Access',
        description: 'S3 bucket is configured with public read access',
        severity: 'HIGH',
        rule: 'AWS017',
        tool: 'tfsec',
        repository: 'examples/aws-simple',
        file: 'main.tf',
        line: 45,
        remediation: 'Set public_access_block_configuration to restrict public access',
        cve: null,
        cvss: null,
        affectedResources: ['aws_s3_bucket.main'],
        tags: ['aws', 's3', 'security'],
        discovered: '2024-01-15T10:00:00Z',
        status: 'open'
      },
      {
        id: '2',
        title: 'RDS Instance Not Encrypted',
        description: 'RDS instance does not have encryption enabled',
        severity: 'MEDIUM',
        rule: 'AWS018',
        tool: 'tfsec',
        repository: 'examples/aws-simple',
        file: 'main.tf',
        line: 120,
        remediation: 'Enable storage_encrypted = true for RDS instance',
        cve: null,
        cvss: null,
        affectedResources: ['aws_db_instance.main'],
        tags: ['aws', 'rds', 'encryption'],
        discovered: '2024-01-15T10:00:00Z',
        status: 'open'
      },
      {
        id: '3',
        title: 'Security Group Allows 0.0.0.0/0',
        description: 'Security group allows access from any IP address',
        severity: 'CRITICAL',
        rule: 'AWS019',
        tool: 'tfsec',
        repository: 'examples/aws-simple',
        file: 'main.tf',
        line: 85,
        remediation: 'Restrict CIDR blocks to specific IP ranges',
        cve: null,
        cvss: null,
        affectedResources: ['aws_security_group.web'],
        tags: ['aws', 'security-group', 'network'],
        discovered: '2024-01-15T10:00:00Z',
        status: 'open'
      },
      {
        id: '4',
        title: 'Log4j Vulnerability',
        description: 'Log4j library version 2.14.1 contains CVE-2021-44228',
        severity: 'CRITICAL',
        rule: 'CVE-2021-44228',
        tool: 'trivy',
        repository: 'examples/aws-simple',
        file: 'user_data.sh',
        line: 12,
        remediation: 'Update to Log4j version 2.17.0 or later',
        cve: 'CVE-2021-44228',
        cvss: 10.0,
        affectedResources: ['log4j-core-2.14.1.jar'],
        tags: ['java', 'log4j', 'rce'],
        discovered: '2024-01-15T10:00:00Z',
        status: 'open'
      },
      {
        id: '5',
        title: 'Weak Password Policy',
        description: 'Database password does not meet complexity requirements',
        severity: 'MEDIUM',
        rule: 'AWS020',
        tool: 'tfsec',
        repository: 'examples/aws-simple',
        file: 'variables.tf',
        line: 95,
        remediation: 'Implement strong password policy with minimum length and complexity',
        cve: null,
        cvss: null,
        affectedResources: ['var.db_password'],
        tags: ['aws', 'password', 'policy'],
        discovered: '2024-01-15T10:00:00Z',
        status: 'open'
      }
    ];

    setVulnerabilities(mockVulnerabilities);

    // Mock security trends
    const mockTrends = [
      { date: '2024-01-10', score: 85, vulnerabilities: 12, critical: 2, high: 4, medium: 4, low: 2 },
      { date: '2024-01-11', score: 87, vulnerabilities: 10, critical: 1, high: 3, medium: 4, low: 2 },
      { date: '2024-01-12', score: 89, vulnerabilities: 8, critical: 1, high: 2, medium: 3, low: 2 },
      { date: '2024-01-13', score: 91, vulnerabilities: 6, critical: 0, high: 2, medium: 2, low: 2 },
      { date: '2024-01-14', score: 93, vulnerabilities: 4, critical: 0, high: 1, medium: 2, low: 1 },
      { date: '2024-01-15', score: 95, vulnerabilities: 2, critical: 0, high: 0, medium: 1, low: 1 }
    ];

    setSecurityTrends(mockTrends);
  };

  const handleSecurityUpdate = (data) => {
    if (data.scanResults) {
      setScanResults(data.scanResults);
      setScanHistory(prev => [data.scanResults, ...prev.slice(0, 9)]);
      
      // Update vulnerabilities if new ones found
      if (data.vulnerabilities) {
        setVulnerabilities(prev => [...data.vulnerabilities, ...prev]);
      }
    }
  };

  const runScan = async () => {
    if (!selectedRepository) {
      alert('Please select a repository');
      return;
    }

    setIsScanning(true);
    
    // Simulate scan with real-time updates
    const scanSteps = [
      { step: 'Initializing scan...', progress: 10 },
      { step: 'Running tfsec analysis...', progress: 30 },
      { step: 'Running Trivy vulnerability scan...', progress: 60 },
      { step: 'Analyzing results...', progress: 80 },
      { step: 'Generating report...', progress: 95 },
      { step: 'Scan completed', progress: 100 }
    ];

    for (let i = 0; i < scanSteps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Update progress in real-time
      setScanResults(prev => ({
        ...prev,
        currentStep: scanSteps[i].step,
        progress: scanSteps[i].progress
      }));
    }

    const mockResults = {
      scanType,
      repository: repositories.find(r => r.id === selectedRepository)?.name,
      timestamp: new Date().toISOString(),
      overallScore: Math.floor(Math.random() * 30) + 70,
      progress: 100,
      currentStep: 'Scan completed',
      tfsec: {
        score: Math.floor(Math.random() * 30) + 70,
        findings: Math.floor(Math.random() * 10),
        critical: Math.floor(Math.random() * 3),
        high: Math.floor(Math.random() * 5),
        medium: Math.floor(Math.random() * 8),
        low: Math.floor(Math.random() * 10)
      },
      trivy: {
        score: Math.floor(Math.random() * 30) + 70,
        vulnerabilities: Math.floor(Math.random() * 15),
        critical: Math.floor(Math.random() * 2),
        high: Math.floor(Math.random() * 4),
        medium: Math.floor(Math.random() * 6),
        low: Math.floor(Math.random() * 8)
      }
    };

    setScanResults(mockResults);
    setScanHistory(prev => [mockResults, ...prev.slice(0, 9)]);
    setIsScanning(false);
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-success-600';
    if (score >= 70) return 'text-warning-600';
    return 'text-danger-600';
  };

  const getScoreBadge = (score) => {
    if (score >= 90) return <span className="badge-success">Excellent</span>;
    if (score >= 70) return <span className="badge-warning">Good</span>;
    return <span className="badge-danger">Poor</span>;
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-600 bg-red-100';
      case 'HIGH': return 'text-orange-600 bg-orange-100';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-100';
      case 'LOW': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'CRITICAL': return <AlertTriangle className="w-4 h-4" />;
      case 'HIGH': return <AlertTriangle className="w-4 h-4" />;
      case 'MEDIUM': return <AlertTriangle className="w-4 h-4" />;
      case 'LOW': return <Shield className="w-4 h-4" />;
      default: return <Shield className="w-4 h-4" />;
    }
  };

  const filteredVulnerabilities = vulnerabilities.filter(vuln => {
    if (filterSeverity !== 'all' && vuln.severity !== filterSeverity) return false;
    if (searchTerm && !vuln.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const vulnerabilityStats = {
    total: vulnerabilities.length,
    critical: vulnerabilities.filter(v => v.severity === 'CRITICAL').length,
    high: vulnerabilities.filter(v => v.severity === 'HIGH').length,
    medium: vulnerabilities.filter(v => v.severity === 'MEDIUM').length,
    low: vulnerabilities.filter(v => v.severity === 'LOW').length
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Security Scanning</h1>
          <p className="mt-2 text-gray-600">
            Scan your infrastructure code for security vulnerabilities and compliance issues
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span>{isConnected ? 'Live Updates' : 'Offline'}</span>
          </div>
          <button className="btn btn-outline">
            <Download className="w-4 h-4 mr-2" />
            Export Reports
          </button>
        </div>
      </div>

      {/* Security Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overall Score</p>
              <p className="text-2xl font-bold text-gray-900">87</p>
            </div>
            <Shield className="w-8 h-8 text-blue-600" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Critical Issues</p>
              <p className="text-2xl font-bold text-red-600">{vulnerabilityStats.critical}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">High Issues</p>
              <p className="text-2xl font-bold text-orange-600">{vulnerabilityStats.high}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-orange-600" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Issues</p>
              <p className="text-2xl font-bold text-gray-900">{vulnerabilityStats.total}</p>
            </div>
            <Eye className="w-8 h-8 text-gray-600" />
          </div>
        </motion.div>
      </div>

      {/* Scan Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Repository
            </label>
            <select
              value={selectedRepository}
              onChange={(e) => setSelectedRepository(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select repository</option>
              {repositories.map((repo) => (
                <option key={repo.id} value={repo.id}>
                  {repo.name} ({repo.environment})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Scan Type
            </label>
            <select
              value={scanType}
              onChange={(e) => setScanType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {scanTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name} - {type.description}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={runScan}
              disabled={!selectedRepository || isScanning}
              className="w-full btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Run Scan
                </>
              )}
            </button>
          </div>
        </div>

        {/* Scan Progress */}
        {isScanning && scanResults && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-800">
                {scanResults.currentStep}
              </span>
              <span className="text-sm text-blue-600">{scanResults.progress}%</span>
            </div>
            <div className="w-full bg-blue-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${scanResults.progress}%` }}
              ></div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Security Trends Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Security Score Trends</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={securityTrends}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Line type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Vulnerabilities Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200"
      >
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Vulnerabilities</h3>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search vulnerabilities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Severities</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
          </div>
        </div>

        <div className="p-6">
          {filteredVulnerabilities.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Shield className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No vulnerabilities found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredVulnerabilities.map((vuln) => (
                <div
                  key={vuln.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedVulnerability(vuln)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(vuln.severity)}`}>
                          {getSeverityIcon(vuln.severity)}
                          <span className="ml-1">{vuln.severity}</span>
                        </span>
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          {vuln.tool}
                        </span>
                        {vuln.cve && (
                          <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                            {vuln.cve}
                          </span>
                        )}
                      </div>
                      <h4 className="font-medium text-gray-900 mb-1">{vuln.title}</h4>
                      <p className="text-sm text-gray-600 mb-2">{vuln.description}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span className="flex items-center space-x-1">
                          <GitPullRequest className="w-4 h-4" />
                          <span>{vuln.repository}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Eye className="w-4 h-4" />
                          <span>{vuln.file}:{vuln.line}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{new Date(vuln.discovered).toLocaleDateString()}</span>
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* Vulnerability Detail Modal */}
      {selectedVulnerability && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  {selectedVulnerability.title}
                </h2>
                <button
                  onClick={() => setSelectedVulnerability(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-6">
              {/* Vulnerability Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Vulnerability Information</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Severity:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(selectedVulnerability.severity)}`}>
                        {selectedVulnerability.severity}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tool:</span>
                      <span>{selectedVulnerability.tool}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Rule:</span>
                      <span>{selectedVulnerability.rule}</span>
                    </div>
                    {selectedVulnerability.cve && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">CVE:</span>
                        <span className="text-blue-600">{selectedVulnerability.cve}</span>
                      </div>
                    )}
                    {selectedVulnerability.cvss && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">CVSS Score:</span>
                        <span className="font-medium">{selectedVulnerability.cvss}/10</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        selectedVulnerability.status === 'open' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {selectedVulnerability.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Location</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Repository:</span>
                      <span>{selectedVulnerability.repository}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">File:</span>
                      <span className="font-mono">{selectedVulnerability.file}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Line:</span>
                      <span>{selectedVulnerability.line}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Discovered:</span>
                      <span>{new Date(selectedVulnerability.discovered).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Description</h3>
                <p className="text-gray-600">{selectedVulnerability.description}</p>
              </div>

              {/* Remediation */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Remediation</h3>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <p className="text-yellow-800">{selectedVulnerability.remediation}</p>
                </div>
              </div>

              {/* Affected Resources */}
              {selectedVulnerability.affectedResources.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Affected Resources</h3>
                  <div className="space-y-2">
                    {selectedVulnerability.affectedResources.map((resource, index) => (
                      <div key={index} className="bg-gray-50 p-2 rounded border">
                        <span className="font-mono text-sm">{resource}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags */}
              {selectedVulnerability.tags.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedVulnerability.tags.map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  Mark as False Positive
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Create Issue
                </button>
                <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                  Mark as Fixed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scan History */}
      {scanHistory.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200"
        >
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Scans</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {scanHistory.map((scan, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-medium text-gray-900">{scan.repository}</h4>
                      <p className="text-sm text-gray-500">
                        {scan.scanType} • {new Date(scan.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`text-2xl font-bold ${getScoreColor(scan.overallScore)}`}>
                        {scan.overallScore}
                      </p>
                      {getScoreBadge(scan.overallScore)}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-3 rounded">
                      <h5 className="font-medium text-gray-900 mb-2">tfsec Results</h5>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Score:</span>
                          <span className={getScoreColor(scan.tfsec.score)}>{scan.tfsec.score}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Findings:</span>
                          <span>{scan.tfsec.findings}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Critical:</span>
                          <span className="text-red-600">{scan.tfsec.critical}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 p-3 rounded">
                      <h5 className="font-medium text-gray-900 mb-2">Trivy Results</h5>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Score:</span>
                          <span className={getScoreColor(scan.trivy.score)}>{scan.trivy.score}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Vulnerabilities:</span>
                          <span>{scan.trivy.vulnerabilities}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Critical:</span>
                          <span className="text-red-600">{scan.trivy.critical}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Security;
