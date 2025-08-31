import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Play,
  Eye,
  Download,
  GitBranch,
  Calendar,
  Activity
} from 'lucide-react';

const Rollback = () => {
  const [rollbacks, setRollbacks] = useState([
    {
      id: '1',
      deploymentId: 'deploy-123',
      pullRequestId: '123',
      repository: 'infra/production',
      reason: 'Deployment failed due to configuration error',
      triggeredBy: 'system',
      lastStableCommit: 'abc123def456',
      status: 'completed',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      completedAt: new Date(Date.now() - 1800000).toISOString(),
      steps: [
        { step: 'checkout', status: 'completed', duration: '2s' },
        { step: 'terraform-plan', status: 'completed', duration: '15s' },
        { step: 'terraform-apply', status: 'completed', duration: '45s' },
        { step: 'verification', status: 'completed', duration: '8s' }
      ]
    },
    {
      id: '2',
      deploymentId: 'deploy-124',
      pullRequestId: '124',
      repository: 'infra/staging',
      reason: 'Manual rollback requested by ops team',
      triggeredBy: 'ops@example.com',
      lastStableCommit: 'def456ghi789',
      status: 'in-progress',
      createdAt: new Date(Date.now() - 1800000).toISOString(),
      steps: [
        { step: 'checkout', status: 'completed', duration: '1s' },
        { step: 'terraform-plan', status: 'in-progress', duration: '12s' },
        { step: 'terraform-apply', status: 'pending', duration: null },
        { step: 'verification', status: 'pending', duration: null }
      ]
    }
  ]);

  const [selectedRollback, setSelectedRollback] = useState(null);
  const [filter, setFilter] = useState('all');

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="badge-info">Pending</span>;
      case 'in-progress':
        return <span className="badge-warning">In Progress</span>;
      case 'completed':
        return <span className="badge-success">Completed</span>;
      case 'failed':
        return <span className="badge-danger">Failed</span>;
      default:
        return <span className="badge-gray">Unknown</span>;
    }
  };

  const getStepStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-success-600" />;
      case 'in-progress':
        return <Clock className="w-4 h-4 text-warning-600" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-danger-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const filteredRollbacks = rollbacks.filter(rollback => {
    if (filter === 'all') return true;
    return rollback.status === filter;
  });

  const triggerManualRollback = () => {
    const newRollback = {
      id: Date.now().toString(),
      deploymentId: null,
      pullRequestId: null,
      repository: 'infra/production',
      reason: 'Manual rollback triggered',
      triggeredBy: 'admin@example.com',
      lastStableCommit: 'HEAD~1',
      status: 'pending',
      createdAt: new Date().toISOString(),
      steps: [
        { step: 'checkout', status: 'pending', duration: null },
        { step: 'terraform-plan', status: 'pending', duration: null },
        { step: 'terraform-apply', status: 'pending', duration: null },
        { step: 'verification', status: 'pending', duration: null }
      ]
    };
    setRollbacks(prev => [newRollback, ...prev]);
    setSelectedRollback(newRollback);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rollback Management</h1>
          <p className="mt-2 text-gray-600">
            Manage failed deployments and execute rollbacks to stable states
          </p>
        </div>
        <div className="flex space-x-3">
          <button className="btn btn-outline">
            <Eye className="w-4 h-4 mr-2" />
            View History
          </button>
          <button 
            onClick={triggerManualRollback}
            className="btn btn-warning"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Manual Rollback
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="p-2 bg-primary-100 rounded-lg">
                <Clock className="w-6 h-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rollbacks.filter(r => r.status === 'pending').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="p-2 bg-warning-100 rounded-lg">
                <Activity className="w-6 h-6 text-warning-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rollbacks.filter(r => r.status === 'in-progress').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="p-2 bg-success-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rollbacks.filter(r => r.status === 'completed').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="p-2 bg-danger-100 rounded-lg">
                <XCircle className="w-6 h-6 text-danger-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Failed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rollbacks.filter(r => r.status === 'failed').length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Rollback list */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filters */}
          <div className="flex space-x-2">
            {['all', 'pending', 'in-progress', 'completed', 'failed'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  filter === status
                    ? 'bg-primary-100 text-primary-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'in-progress' ? 'In Progress' : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>

          {/* Rollback items */}
          <div className="space-y-4">
            {filteredRollbacks.map((rollback) => (
              <motion.div
                key={rollback.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card hover:shadow-medium transition-shadow cursor-pointer"
                onClick={() => setSelectedRollback(rollback)}
              >
                <div className="card-content">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="p-2 rounded-lg bg-warning-100">
                          <RotateCcw className="w-4 h-4 text-warning-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">
                            Rollback #{rollback.id}
                          </h3>
                          <p className="text-sm text-gray-600">{rollback.repository}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                        <div>
                          <span className="text-gray-500">Triggered By:</span>
                          <p className="font-medium text-gray-900">{rollback.triggeredBy}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Target Commit:</span>
                          <p className="font-mono text-xs text-gray-900">
                            {rollback.lastStableCommit.substring(0, 8)}
                          </p>
                        </div>
                        <div>
                          <span className="text-gray-500">Status:</span>
                          <div className="mt-1">{getStatusBadge(rollback.status)}</div>
                        </div>
                        <div>
                          <span className="text-gray-500">Duration:</span>
                          <p className="font-medium text-gray-900">
                            {rollback.completedAt && rollback.createdAt 
                              ? Math.round((new Date(rollback.completedAt) - new Date(rollback.createdAt)) / 1000 / 60)
                              : 'N/A'
                            }m
                          </p>
                        </div>
                      </div>

                      <div className="text-sm text-gray-600 mb-3">
                        <strong>Reason:</strong> {rollback.reason}
                      </div>

                      {/* Progress steps */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium text-gray-900">Progress:</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {rollback.steps.map((step, index) => (
                            <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                              {getStepStatusIcon(step.status)}
                              <div className="text-xs">
                                <div className="font-medium text-gray-900 capitalize">
                                  {step.step.replace('-', ' ')}
                                </div>
                                <div className="text-gray-500">
                                  {step.duration || 'Pending'}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right text-sm text-gray-500">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {new Date(rollback.createdAt).toLocaleDateString()}
                      </div>
                      <div className="flex items-center mt-1">
                        <Clock className="w-4 h-4 mr-1" />
                        {new Date(rollback.createdAt).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Rollback details */}
        <div className="lg:col-span-1">
          {selectedRollback ? (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card sticky top-6"
            >
              <div className="card-header">
                <h3 className="card-title">Rollback Details</h3>
                <p className="card-description">#{selectedRollback.id}</p>
              </div>
              <div className="card-content space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Repository</h4>
                  <p className="text-sm text-gray-600">{selectedRollback.repository}</p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Reason</h4>
                  <p className="text-sm text-gray-600">{selectedRollback.reason}</p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Target Commit</h4>
                  <div className="flex items-center space-x-2">
                    <GitBranch className="w-4 h-4 text-gray-500" />
                    <span className="font-mono text-sm text-gray-600">
                      {selectedRollback.lastStableCommit}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Triggered By</h4>
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{selectedRollback.triggeredBy}</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Status</h4>
                  <div className="flex items-center space-x-2">
                    {getStatusBadge(selectedRollback.status)}
                  </div>
                </div>

                {selectedRollback.status === 'pending' && (
                  <div className="pt-4 border-t border-gray-200">
                    <h4 className="font-medium text-gray-900 mb-3">Actions</h4>
                    <div className="space-y-2">
                      <button className="btn btn-warning w-full">
                        <Play className="w-4 h-4 mr-2" />
                        Start Rollback
                      </button>
                      <button className="btn btn-outline w-full">
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </button>
                    </div>
                  </div>
                )}

                {selectedRollback.status === 'in-progress' && (
                  <div className="pt-4 border-t border-gray-200">
                    <h4 className="font-medium text-gray-900 mb-3">Progress</h4>
                    <div className="space-y-2">
                      {selectedRollback.steps.map((step, index) => (
                        <div key={index} className="flex items-center justify-between text-sm">
                          <div className="flex items-center">
                            {getStepStatusIcon(step.status)}
                            <span className="ml-2 capitalize">
                              {step.step.replace('-', ' ')}
                            </span>
                          </div>
                          <span className="text-gray-500">
                            {step.duration || 'Pending'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedRollback.status === 'completed' && (
                  <div className="pt-4 border-t border-gray-200">
                    <h4 className="font-medium text-gray-900 mb-3">Results</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Total Duration:</span>
                        <span className="font-medium text-gray-900">
                          {Math.round((new Date(selectedRollback.completedAt) - new Date(selectedRollback.createdAt)) / 1000 / 60)}m
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Completed At:</span>
                        <span className="font-medium text-gray-900">
                          {new Date(selectedRollback.completedAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="card">
              <div className="card-content">
                <div className="text-center py-12">
                  <RotateCcw className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Rollback Selected</h3>
                  <p className="text-gray-500">
                    Select a rollback operation to view details
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Rollback;
