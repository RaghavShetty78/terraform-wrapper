import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Square,
  RotateCcw,
  Eye,
  Download,
  Upload,
  GitBranch,
  Settings,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';

const Terraform = () => {
  const [selectedRepository, setSelectedRepository] = useState('');
  const [workingDirectory, setWorkingDirectory] = useState('');
  const [operation, setOperation] = useState('plan');
  const [variables, setVariables] = useState({});
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState([]);

  const repositories = [
    { id: '1', name: 'infra/production', branch: 'main', status: 'active' },
    { id: '2', name: 'infra/staging', branch: 'develop', status: 'active' },
    { id: '3', name: 'infra/dev', branch: 'feature/new-feature', status: 'draft' }
  ];

  const operations = [
    { id: 'plan', name: 'Plan', description: 'Preview changes', icon: Eye, color: 'primary' },
    { id: 'apply', name: 'Apply', description: 'Deploy changes', icon: Play, color: 'success' },
    { id: 'destroy', name: 'Destroy', description: 'Remove resources', icon: Square, color: 'danger' },
    { id: 'refresh', name: 'Refresh', description: 'Update state', icon: RotateCcw, color: 'warning' }
  ];

  const addLog = (message, type = 'info') => {
    setLogs(prev => [...prev, {
      id: Date.now(),
      message,
      type,
      timestamp: new Date().toISOString()
    }]);
  };

  const handleOperation = async () => {
    if (!selectedRepository || !workingDirectory) {
      addLog('Please select repository and working directory', 'error');
      return;
    }

    setIsRunning(true);
    addLog(`Starting ${operation} operation for ${selectedRepository}`, 'info');

    // Simulate operation
    setTimeout(() => {
      addLog(`${operation} operation completed successfully`, 'success');
      setIsRunning(false);
    }, 3000);
  };

  const getOperationIcon = (op) => {
    const opData = operations.find(o => o.id === op);
    if (!opData) return Play;
    const Icon = opData.icon;
    return <Icon className="w-4 h-4" />;
  };

  const getOperationColor = (op) => {
    const opData = operations.find(o => o.id === op);
    if (!opData) return 'primary';
    return opData.color;
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Terraform Operations</h1>
          <p className="mt-2 text-gray-600">
            Manage your infrastructure with Terraform operations
          </p>
        </div>
        <div className="flex space-x-3">
          <button className="btn btn-outline">
            <GitBranch className="w-4 h-4 mr-2" />
            Manage Repositories
          </button>
          <button className="btn btn-outline">
            <Settings className="w-4 h-4 mr-2" />
            Configuration
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Operation configuration */}
        <div className="lg:col-span-1 space-y-6">
          {/* Repository selection */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Repository</h3>
              <p className="card-description">Select the repository to work with</p>
            </div>
            <div className="card-content">
              <select
                value={selectedRepository}
                onChange={(e) => setSelectedRepository(e.target.value)}
                className="select w-full mb-4"
              >
                <option value="">Select repository</option>
                {repositories.map(repo => (
                  <option key={repo.id} value={repo.id}>
                    {repo.name} ({repo.branch})
                  </option>
                ))}
              </select>
              
              {selectedRepository && (
                <div className="p-3 bg-gray-50 rounded-md">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Status:</span>
                    <span className={`badge-${repositories.find(r => r.id === selectedRepository)?.status === 'active' ? 'success' : 'warning'}`}>
                      {repositories.find(r => r.id === selectedRepository)?.status}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Working directory */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Working Directory</h3>
              <p className="card-description">Path to Terraform configuration</p>
            </div>
            <div className="card-content">
              <input
                type="text"
                value={workingDirectory}
                onChange={(e) => setWorkingDirectory(e.target.value)}
                placeholder="/path/to/terraform/config"
                className="input w-full"
              />
            </div>
          </div>

          {/* Variables */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Variables</h3>
              <p className="card-description">Custom variables for Terraform</p>
            </div>
            <div className="card-content">
              <div className="space-y-3">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Variable name"
                    className="input flex-1"
                  />
                  <input
                    type="text"
                    placeholder="Value"
                    className="input flex-1"
                  />
                  <button className="btn btn-outline btn-sm">Add</button>
                </div>
                {Object.keys(variables).length > 0 && (
                  <div className="space-y-2">
                    {Object.entries(variables).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm font-mono">{key} = {value}</span>
                        <button className="text-red-500 hover:text-red-700">×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Operation execution and logs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Operation selection */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Operation</h3>
              <p className="card-description">Choose the Terraform operation to execute</p>
            </div>
            <div className="card-content">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {operations.map((op) => (
                  <button
                    key={op.id}
                    onClick={() => setOperation(op.id)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      operation === op.id
                        ? `border-${op.color}-500 bg-${op.color}-50`
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-center">
                      <div className={`mx-auto w-8 h-8 rounded-full bg-${op.color}-100 flex items-center justify-center mb-2`}>
                        <op.icon className={`w-4 h-4 text-${op.color}-600`} />
                      </div>
                      <h4 className="font-medium text-gray-900">{op.name}</h4>
                      <p className="text-xs text-gray-500">{op.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Execute operation */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Execute Operation</h3>
              <p className="card-description">Run the selected Terraform operation</p>
            </div>
            <div className="card-content">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    {getOperationIcon(operation)}
                    <span>Operation: {operations.find(o => o.id === operation)?.name}</span>
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    Repository: {repositories.find(r => r.id === selectedRepository)?.name || 'Not selected'}
                  </div>
                </div>
                <button
                  onClick={handleOperation}
                  disabled={isRunning || !selectedRepository || !workingDirectory}
                  className={`btn btn-${getOperationColor(operation)} btn-lg ${
                    isRunning ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {isRunning ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Running...
                    </>
                  ) : (
                    <>
                      {getOperationIcon(operation)}
                      <span className="ml-2">Execute {operations.find(o => o.id === operation)?.name}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Operation logs */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="card-title">Operation Logs</h3>
                  <p className="card-description">Real-time operation output and logs</p>
                </div>
                <div className="flex space-x-2">
                  <button className="btn btn-outline btn-sm">
                    <Download className="w-4 h-4 mr-1" />
                    Export
                  </button>
                  <button 
                    onClick={() => setLogs([])}
                    className="btn btn-outline btn-sm"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
            <div className="card-content">
              <div className="bg-gray-900 rounded-md p-4 h-64 overflow-y-auto">
                {logs.length === 0 ? (
                  <div className="text-gray-400 text-center py-8">
                    <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No logs yet. Execute an operation to see output.</p>
                  </div>
                ) : (
                  <div className="space-y-1 font-mono text-sm">
                    {logs.map((log) => (
                      <div key={log.id} className={`flex items-start space-x-2 ${
                        log.type === 'error' ? 'text-red-400' :
                        log.type === 'success' ? 'text-green-400' :
                        log.type === 'warning' ? 'text-yellow-400' :
                        'text-gray-300'
                      }`}>
                        <span className="text-gray-500 text-xs">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                        <span className="flex-1">{log.message}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent operations */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Operations</h3>
          <p className="card-description">History of executed Terraform operations</p>
        </div>
        <div className="card-content">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Operation
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Repository
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Eye className="w-4 h-4 text-primary-600 mr-2" />
                      <span className="text-sm font-medium text-gray-900">Plan</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    infra/production
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="badge-success">Completed</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    2m 15s
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    2 minutes ago
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-primary-600 hover:text-primary-900 mr-3">View</button>
                    <button className="text-gray-600 hover:text-gray-900">Download</button>
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Play className="w-4 h-4 text-success-600 mr-2" />
                      <span className="text-sm font-medium text-gray-900">Apply</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    infra/staging
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="badge-success">Completed</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    5m 32s
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    1 hour ago
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-primary-600 hover:text-primary-900 mr-3">View</button>
                    <button className="text-gray-600 hover:text-gray-900">Download</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terraform;
