import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Eye,
  MessageSquare,
  User,
  Calendar,
  DollarSign,
  Shield
} from 'lucide-react';

const Approvals = () => {
  const [approvals, setApprovals] = useState([
    {
      id: '1',
      pullRequestId: '123',
      pullRequestNumber: 123,
      repository: 'infra/production',
      operation: 'apply',
      requester: 'dev@example.com',
      estimatedCost: 1250.50,
      securityScore: 94,
      status: 'pending',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      approvers: [],
      comments: [
        {
          id: '1',
          user: 'reviewer@example.com',
          comment: 'This looks good, but please confirm the cost increase is necessary.',
          timestamp: new Date(Date.now() - 1800000).toISOString()
        }
      ]
    },
    {
      id: '2',
      pullRequestId: '124',
      pullRequestNumber: 124,
      repository: 'infra/staging',
      operation: 'destroy',
      requester: 'ops@example.com',
      estimatedCost: -450.75,
      securityScore: 98,
      status: 'approved',
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      approvers: [
        {
          user: 'manager@example.com',
          action: 'approve',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          comment: 'Approved for cleanup'
        }
      ],
      comments: []
    }
  ]);

  const [selectedApproval, setSelectedApproval] = useState(null);
  const [filter, setFilter] = useState('all');

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="badge-info">Pending</span>;
      case 'approved':
        return <span className="badge-success">Approved</span>;
      case 'rejected':
        return <span className="badge-danger">Rejected</span>;
      case 'cancelled':
        return <span className="badge-gray">Cancelled</span>;
      default:
        return <span className="badge-gray">Unknown</span>;
    }
  };

  const getOperationIcon = (operation) => {
    switch (operation) {
      case 'apply':
        return <CheckCircle className="w-4 h-4 text-success-600" />;
      case 'destroy':
        return <XCircle className="w-4 h-4 text-danger-600" />;
      default:
        return <Clock className="w-4 h-4 text-primary-600" />;
    }
  };

  const getOperationColor = (operation) => {
    switch (operation) {
      case 'apply':
        return 'success';
      case 'destroy':
        return 'danger';
      default:
        return 'primary';
    }
  };

  const filteredApprovals = approvals.filter(approval => {
    if (filter === 'all') return true;
    return approval.status === filter;
  });

  const handleApprove = (approvalId) => {
    setApprovals(prev => prev.map(approval => 
      approval.id === approvalId 
        ? { ...approval, status: 'approved' }
        : approval
    ));
  };

  const handleReject = (approvalId) => {
    setApprovals(prev => prev.map(approval => 
      approval.id === approvalId 
        ? { ...approval, status: 'rejected' }
        : approval
    ));
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Approvals</h1>
          <p className="mt-2 text-gray-600">
            Manage deployment approval workflows and security reviews
          </p>
        </div>
        <div className="flex space-x-3">
          <button className="btn btn-outline">
            <Eye className="w-4 h-4 mr-2" />
            View History
          </button>
          <button className="btn btn-primary">
            <MessageSquare className="w-4 h-4 mr-2" />
            New Request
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
                  {approvals.filter(a => a.status === 'pending').length}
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
                <p className="text-sm font-medium text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-gray-900">
                  {approvals.filter(a => a.status === 'approved').length}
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
                <p className="text-sm font-medium text-gray-600">Rejected</p>
                <p className="text-2xl font-bold text-gray-900">
                  {approvals.filter(a => a.status === 'rejected').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="p-2 bg-warning-100 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-warning-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{approvals.length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Approval list */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filters */}
          <div className="flex space-x-2">
            {['all', 'pending', 'approved', 'rejected'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  filter === status
                    ? 'bg-primary-100 text-primary-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>

          {/* Approval items */}
          <div className="space-y-4">
            {filteredApprovals.map((approval) => (
              <motion.div
                key={approval.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card hover:shadow-medium transition-shadow cursor-pointer"
                onClick={() => setSelectedApproval(approval)}
              >
                <div className="card-content">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className={`p-2 rounded-lg bg-${getOperationColor(approval.operation)}-100`}>
                          {getOperationIcon(approval.operation)}
                        </div>
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">
                            PR #{approval.pullRequestNumber} - {approval.operation}
                          </h3>
                          <p className="text-sm text-gray-600">{approval.repository}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Requester:</span>
                          <p className="font-medium text-gray-900">{approval.requester}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Cost:</span>
                          <p className={`font-medium ${
                            approval.estimatedCost > 0 ? 'text-danger-600' : 'text-success-600'
                          }`}>
                            ${Math.abs(approval.estimatedCost)}
                            {approval.estimatedCost > 0 ? ' increase' : ' decrease'}
                          </p>
                        </div>
                        <div>
                          <span className="text-gray-500">Security:</span>
                          <p className="font-medium text-gray-900">{approval.securityScore}%</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Status:</span>
                          <div className="mt-1">{getStatusBadge(approval.status)}</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right text-sm text-gray-500">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {new Date(approval.createdAt).toLocaleDateString()}
                      </div>
                      <div className="flex items-center mt-1">
                        <Clock className="w-4 h-4 mr-1" />
                        {new Date(approval.createdAt).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>

                  {approval.comments.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex items-center text-sm text-gray-600 mb-2">
                        <MessageSquare className="w-4 h-4 mr-1" />
                        {approval.comments.length} comment{approval.comments.length !== 1 ? 's' : ''}
                      </div>
                      <div className="text-sm text-gray-700">
                        {approval.comments[0].comment}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Approval details */}
        <div className="lg:col-span-1">
          {selectedApproval ? (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card sticky top-6"
            >
              <div className="card-header">
                <h3 className="card-title">Approval Details</h3>
                <p className="card-description">PR #{selectedApproval.pullRequestNumber}</p>
              </div>
              <div className="card-content space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Repository</h4>
                  <p className="text-sm text-gray-600">{selectedApproval.repository}</p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Operation</h4>
                  <div className="flex items-center space-x-2">
                    {getOperationIcon(selectedApproval.operation)}
                    <span className="text-sm text-gray-600 capitalize">
                      {selectedApproval.operation}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Cost Impact</h4>
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-gray-500" />
                    <span className={`text-sm font-medium ${
                      selectedApproval.estimatedCost > 0 ? 'text-danger-600' : 'text-success-600'
                    }`}>
                      ${Math.abs(selectedApproval.estimatedCost)}
                      {selectedApproval.estimatedCost > 0 ? ' increase' : ' decrease'}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Security Score</h4>
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-600">
                      {selectedApproval.securityScore}%
                    </span>
                  </div>
                </div>

                {selectedApproval.status === 'pending' && (
                  <div className="pt-4 border-t border-gray-200">
                    <h4 className="font-medium text-gray-900 mb-3">Actions</h4>
                    <div className="space-y-2">
                      <button
                        onClick={() => handleApprove(selectedApproval.id)}
                        className="btn btn-success w-full"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(selectedApproval.id)}
                        className="btn btn-danger w-full"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </button>
                    </div>
                  </div>
                )}

                {selectedApproval.approvers.length > 0 && (
                  <div className="pt-4 border-t border-gray-200">
                    <h4 className="font-medium text-gray-900 mb-3">Approvers</h4>
                    <div className="space-y-2">
                      {selectedApproval.approvers.map((approver, index) => (
                        <div key={index} className="flex items-center justify-between text-sm">
                          <div className="flex items-center">
                            <User className="w-4 h-4 text-gray-400 mr-2" />
                            <span className="text-gray-600">{approver.user}</span>
                          </div>
                          <span className={`badge-${approver.action === 'approve' ? 'success' : 'danger'}`}>
                            {approver.action}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="card">
              <div className="card-content">
                <div className="text-center py-12">
                  <Eye className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Approval Selected</h3>
                  <p className="text-gray-500">
                    Select an approval request to view details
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

export default Approvals;
