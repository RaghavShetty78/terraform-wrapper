import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  GitPullRequest, 
  GitBranch, 
  GitCommit, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertTriangle,
  Play,
  Pause,
  RefreshCw,
  Eye,
  MessageSquare,
  Users,
  Calendar,
  TrendingUp,
  Shield,
  DollarSign
} from 'lucide-react';
import { useWebSocket } from '../hooks/useWebSocket';

const GitHubIntegration = () => {
  const [prs, setPRs] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [webhooks, setWebhooks] = useState([]);
  const [status, setStatus] = useState({});
  const [selectedPR, setSelectedPR] = useState(null);
  const [selectedDeployment, setSelectedDeployment] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const { lastMessage } = useWebSocket();

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (lastMessage) {
      const data = JSON.parse(lastMessage);
      if (data.type === 'github_webhook') {
        fetchData();
      } else if (data.type === 'pr_status_update') {
        setPRs(prev => prev.map(pr => pr.id === data.pr.id ? data.pr : pr));
      } else if (data.type === 'deployment_progress') {
        setDeployments(prev => prev.map(d => d.id === data.deployment.id ? data.deployment : d));
      }
    }
  }, [lastMessage]);

  const fetchData = async () => {
    try {
      const [prsRes, deploymentsRes, webhooksRes, statusRes] = await Promise.all([
        fetch('/api/github/prs'),
        fetch('/api/github/deployments'),
        fetch('/api/github/webhooks'),
        fetch('/api/github/status')
      ]);

      if (prsRes.ok) setPRs(await prsRes.json());
      if (deploymentsRes.ok) setDeployments(await deploymentsRes.json());
      if (webhooksRes.ok) setWebhooks(await webhooksRes.json());
      if (statusRes.ok) setStatus(await statusRes.json());
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ready': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'failed': return 'text-red-600 bg-red-100';
      case 'security_issues': return 'text-orange-600 bg-orange-100';
      case 'cost_issues': return 'text-purple-600 bg-purple-100';
      case 'merged': return 'text-blue-600 bg-blue-100';
      case 'closed': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'ready': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'failed': return <XCircle className="w-4 h-4" />;
      case 'security_issues': return <AlertTriangle className="w-4 h-4" />;
      case 'cost_issues': return <DollarSign className="w-4 h-4" />;
      case 'merged': return <GitCommit className="w-4 h-4" />;
      case 'closed': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const filteredPRs = prs.filter(pr => {
    if (filter !== 'all' && pr.status !== filter) return false;
    if (searchTerm && !pr.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const filteredDeployments = deployments.filter(deployment => {
    if (filter !== 'all' && deployment.status !== filter) return false;
    if (searchTerm && !deployment.environment.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">GitHub Integration</h1>
          <p className="text-gray-600 mt-2">Monitor PRs, deployments, and workflow status in real-time</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={fetchData}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </motion.div>

      {/* Status Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total PRs</p>
              <p className="text-2xl font-bold text-gray-900">{status.total_prs || 0}</p>
            </div>
            <GitPullRequest className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open PRs</p>
              <p className="text-2xl font-bold text-green-600">{status.open_prs || 0}</p>
            </div>
            <GitBranch className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Deployments</p>
              <p className="text-2xl font-bold text-yellow-600">{status.active_deployments || 0}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-yellow-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Failed PRs</p>
              <p className="text-2xl font-bold text-red-600">{status.failed_prs || 0}</p>
            </div>
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
        </div>
      </motion.div>

      {/* Filters and Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white p-4 rounded-xl shadow-sm border border-gray-200"
      >
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search PRs, deployments, or repositories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex space-x-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="ready">Ready</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="security_issues">Security Issues</option>
              <option value="cost_issues">Cost Issues</option>
              <option value="merged">Merged</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pull Requests */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200"
        >
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Pull Requests</h2>
            <p className="text-gray-600 mt-1">Monitor PR status and automated checks</p>
          </div>
          <div className="p-6 space-y-4">
            {filteredPRs.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <GitPullRequest className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No pull requests found</p>
              </div>
            ) : (
              filteredPRs.map((pr) => (
                <div
                  key={pr.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedPR(pr)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(pr.status)}`}>
                          {getStatusIcon(pr.status)}
                          <span className="ml-1">{pr.status.replace('_', ' ')}</span>
                        </span>
                        <span className="text-sm text-gray-500">#{pr.number}</span>
                      </div>
                      <h3 className="font-medium text-gray-900 mb-1">{pr.title}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span className="flex items-center space-x-1">
                          <Users className="w-4 h-4" />
                          <span>{pr.author}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(pr.updated_at).toLocaleDateString()}</span>
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Checks Status */}
                  {pr.checks.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center space-x-4">
                        {pr.checks.map((check, index) => (
                          <div key={index} className="flex items-center space-x-1">
                            {check.conclusion === 'success' ? (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            ) : check.conclusion === 'failure' ? (
                              <XCircle className="w-4 h-4 text-red-500" />
                            ) : (
                              <Clock className="w-4 h-4 text-yellow-500" />
                            )}
                            <span className="text-xs text-gray-600">{check.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Security and Cost Summary */}
                  {(pr.security_scan || pr.cost_analysis) && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center space-x-4">
                        {pr.security_scan && (
                          <div className="flex items-center space-x-1">
                            <Shield className={`w-4 h-4 ${pr.security_scan.score >= 80 ? 'text-green-500' : pr.security_scan.score >= 60 ? 'text-yellow-500' : 'text-red-500'}`} />
                            <span className="text-xs text-gray-600">Security: {pr.security_scan.score}/100</span>
                          </div>
                        )}
                        {pr.cost_analysis && (
                          <div className="flex items-center space-x-1">
                            <DollarSign className={`w-4 h-4 ${pr.cost_analysis.cost_change > 0 ? 'text-red-500' : 'text-green-500'}`} />
                            <span className="text-xs text-gray-600">
                              Cost: ${pr.cost_analysis.monthly_cost}/mo
                              {pr.cost_analysis.cost_change !== 0 && (
                                <span className={pr.cost_analysis.cost_change > 0 ? 'text-red-500' : 'text-green-500'}>
                                  {pr.cost_analysis.cost_change > 0 ? '+' : ''}{pr.cost_analysis.cost_change}
                                </span>
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* Deployments */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200"
        >
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Deployments</h2>
            <p className="text-gray-600 mt-1">Track deployment progress and status</p>
          </div>
          <div className="p-6 space-y-4">
            {filteredDeployments.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No deployments found</p>
              </div>
            ) : (
              filteredDeployments.map((deployment) => (
                <div
                  key={deployment.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedDeployment(deployment)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          deployment.status === 'completed' ? 'text-green-600 bg-green-100' :
                          deployment.status === 'failed' ? 'text-red-600 bg-red-100' :
                          'text-yellow-600 bg-yellow-100'
                        }`}>
                          {deployment.status === 'completed' ? <CheckCircle className="w-4 h-4" /> :
                           deployment.status === 'failed' ? <XCircle className="w-4 h-4" /> :
                           <Clock className="w-4 h-4" />}
                          <span className="ml-1">{deployment.status}</span>
                        </span>
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          {deployment.environment}
                        </span>
                      </div>
                      <h3 className="font-medium text-gray-900 mb-1">
                        {deployment.repository} - {deployment.branch}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span className="flex items-center space-x-1">
                          <GitCommit className="w-4 h-4" />
                          <span>{deployment.commit.substring(0, 7)}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(deployment.created_at).toLocaleDateString()}</span>
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                      {deployment.status === 'pending' && (
                        <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                          <Pause className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                      <span>Progress</span>
                      <span>{deployment.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${deployment.progress}%` }}
                      ></div>
                    </div>
                    <div className="mt-2 text-xs text-gray-500">
                      Current step: {deployment.current_step}
                    </div>
                  </div>

                  {/* Steps */}
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="flex items-center space-x-2">
                      {deployment.steps.map((step, index) => {
                        const stepIndex = deployment.steps.indexOf(deployment.current_step);
                        const isCompleted = index < stepIndex;
                        const isCurrent = index === stepIndex;
                        const isPending = index > stepIndex;

                        return (
                          <div
                            key={step}
                            className={`flex items-center space-x-1 text-xs ${
                              isCompleted ? 'text-green-600' :
                              isCurrent ? 'text-blue-600' :
                              'text-gray-400'
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle className="w-3 h-3" />
                            ) : isCurrent ? (
                              <Clock className="w-3 h-3" />
                            ) : (
                              <div className="w-3 h-3 rounded-full border border-gray-300" />
                            )}
                            <span className="hidden sm:inline">{step}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>

      {/* Webhook Events */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200"
      >
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Recent Webhook Events</h2>
          <p className="text-gray-600 mt-1">Live GitHub webhook activity</p>
        </div>
        <div className="p-6">
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {webhooks.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No webhook events yet</p>
              </div>
            ) : (
              webhooks.map((event) => (
                <div key={event.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-3 h-3 rounded-full ${
                    event.event === 'pull_request' ? 'bg-blue-500' :
                    event.event === 'push' ? 'bg-green-500' :
                    event.event === 'deployment' ? 'bg-purple-500' :
                    'bg-gray-500'
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900">{event.event}</span>
                      {event.action && (
                        <span className="text-sm text-gray-500">({event.action})</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600">
                      {event.repository} • {event.sender} • {new Date(event.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default GitHubIntegration;
