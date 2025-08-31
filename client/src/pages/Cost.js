import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calculator,
  Download,
  RefreshCw,
  Eye,
  BarChart3,
  PieChart,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, BarChart, Bar } from 'recharts';

const Cost = () => {
  const [selectedRepository, setSelectedRepository] = useState('');
  const [costData, setCostData] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [timeRange, setTimeRange] = '6M';

  const repositories = [
    { id: '1', name: 'infra/production', currentCost: 1250.50, change: 12.5 },
    { id: '2', name: 'infra/staging', currentCost: 450.75, change: -5.2 },
    { id: '3', name: 'infra/dev', currentCost: 180.25, change: 8.7 }
  ];

  const timeRanges = [
    { id: '1M', name: '1 Month', months: 1 },
    { id: '3M', name: '3 Months', months: 3 },
    { id: '6M', name: '6 Months', months: 6 },
    { id: '1Y', name: '1 Year', months: 12 }
  ];

  const mockCostData = {
    monthly: [
      { month: 'Jan', cost: 1100, change: 0 },
      { month: 'Feb', cost: 1150, change: 4.5 },
      { month: 'Mar', cost: 1200, change: 4.3 },
      { month: 'Apr', cost: 1180, change: -1.7 },
      { month: 'May', cost: 1250, change: 5.9 },
      { month: 'Jun', cost: 1300, change: 4.0 }
    ],
    breakdown: [
      { service: 'AWS EC2', cost: 450.75, percentage: 36.0, change: 15.2 },
      { service: 'AWS RDS', cost: 320.50, percentage: 25.6, change: 8.7 },
      { service: 'AWS S3', cost: 180.25, percentage: 14.4, change: -2.1 },
      { service: 'AWS Lambda', cost: 95.00, percentage: 7.6, change: 22.5 },
      { service: 'AWS CloudWatch', cost: 45.00, percentage: 3.6, change: 0.0 },
      { service: 'Other', cost: 159.00, percentage: 12.8, change: 5.3 }
    ],
    forecast: [
      { month: 'Jul', cost: 1350, trend: 'up' },
      { month: 'Aug', cost: 1400, trend: 'up' },
      { month: 'Sep', cost: 1380, trend: 'down' },
      { month: 'Oct', cost: 1450, trend: 'up' }
    ]
  };

  const runCostAnalysis = async () => {
    if (!selectedRepository) {
      alert('Please select a repository');
      return;
    }

    setIsAnalyzing(true);
    
    // Simulate cost analysis
    setTimeout(() => {
      setCostData(mockCostData);
      setIsAnalyzing(false);
    }, 2000);
  };

  const getChangeColor = (change) => {
    if (change > 0) return 'text-danger-600';
    if (change < 0) return 'text-success-600';
    return 'text-gray-600';
  };

  const getChangeIcon = (change) => {
    if (change > 0) return <TrendingUp className="w-4 h-4" />;
    if (change < 0) return <TrendingDown className="w-4 h-4" />;
    return null;
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cost Analysis</h1>
          <p className="mt-2 text-gray-600">
            Monitor and analyze your infrastructure costs with Infracost
          </p>
        </div>
        <div className="flex space-x-3">
          <button className="btn btn-outline">
            <Download className="w-4 h-4 mr-2" />
            Export Reports
          </button>
          <button className="btn btn-primary">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration */}
        <div className="lg:col-span-1 space-y-6">
          {/* Repository selection */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Repository</h3>
              <p className="card-description">Select the repository to analyze</p>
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
                    {repo.name}
                  </option>
                ))}
              </select>
              
              {selectedRepository && (
                <div className="p-3 bg-gray-50 rounded-md">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-600">Current Cost:</span>
                    <span className="font-medium text-gray-900">
                      ${repositories.find(r => r.id === selectedRepository)?.currentCost}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Change:</span>
                    <div className={`flex items-center ${getChangeColor(repositories.find(r => r.id === selectedRepository)?.change)}`}>
                      {getChangeIcon(repositories.find(r => r.id === selectedRepository)?.change)}
                      <span className="ml-1 font-medium">
                        {repositories.find(r => r.id === selectedRepository)?.change > 0 ? '+' : ''}
                        {repositories.find(r => r.id === selectedRepository)?.change}%
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Time range selection */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Time Range</h3>
              <p className="card-description">Select the analysis period</p>
            </div>
            <div className="card-content">
              <div className="grid grid-cols-2 gap-2">
                {timeRanges.map((range) => (
                  <button
                    key={range.id}
                    onClick={() => setTimeRange(range.id)}
                    className={`p-3 rounded-lg border-2 transition-all text-center ${
                      timeRange === range.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-sm font-medium text-gray-900">{range.name}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Run analysis */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Cost Analysis</h3>
              <p className="card-description">Run cost analysis for the selected repository</p>
            </div>
            <div className="card-content">
              <button
                onClick={runCostAnalysis}
                disabled={isAnalyzing || !selectedRepository}
                className={`btn btn-primary btn-lg w-full ${
                  isAnalyzing || !selectedRepository ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Calculator className="w-4 h-4 mr-2" />
                    Run Cost Analysis
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-2 space-y-6">
          {costData ? (
            <>
              {/* Cost trend chart */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
              >
                <div className="card-header">
                  <h3 className="card-title">Cost Trend</h3>
                  <p className="card-description">Monthly cost changes over time</p>
                </div>
                <div className="card-content">
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={costData.monthly}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(value) => [`$${value}`, 'Cost']} />
                        <Line 
                          type="monotone" 
                          dataKey="cost" 
                          stroke="#3b82f6" 
                          strokeWidth={2}
                          dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </motion.div>

              {/* Cost breakdown */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="card"
              >
                <div className="card-header">
                  <h3 className="card-title">Cost Breakdown</h3>
                  <p className="card-description">Cost distribution by service</p>
                </div>
                <div className="card-content">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsPieChart>
                          <Pie
                            data={costData.breakdown}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="cost"
                          >
                            {costData.breakdown.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => [`$${value}`, 'Cost']} />
                        </RechartsPieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-3">
                      {costData.breakdown.map((service, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                          <div className="flex items-center">
                            <div 
                              className="w-3 h-3 rounded-full mr-3"
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            <div>
                              <div className="font-medium text-gray-900">{service.service}</div>
                              <div className="text-sm text-gray-500">{service.percentage}%</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium text-gray-900">${service.cost}</div>
                            <div className={`text-sm flex items-center ${getChangeColor(service.change)}`}>
                              {getChangeIcon(service.change)}
                              <span className="ml-1">
                                {service.change > 0 ? '+' : ''}{service.change}%
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Cost forecast */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="card"
              >
                <div className="card-header">
                  <h3 className="card-title">Cost Forecast</h3>
                  <p className="card-description">Predicted costs for upcoming months</p>
                </div>
                <div className="card-content">
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={costData.forecast}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(value) => [`$${value}`, 'Cost']} />
                        <Bar dataKey="cost" fill="#3b82f6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-4 flex items-center justify-center space-x-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <div className="w-3 h-3 bg-primary-500 rounded mr-2"></div>
                      Forecasted Cost
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <AlertTriangle className="w-4 h-4 text-warning-500 mr-2" />
                      Based on current trends
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          ) : (
            <div className="card">
              <div className="card-content">
                <div className="text-center py-12">
                  <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Cost Data</h3>
                  <p className="text-gray-500 mb-4">
                    Select a repository and run cost analysis to see results
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cost optimization suggestions */}
      {costData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card"
        >
          <div className="card-header">
            <h3 className="card-title">Cost Optimization Suggestions</h3>
            <p className="card-description">Recommendations to reduce infrastructure costs</p>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 border border-warning-200 rounded-lg bg-warning-50">
                <div className="flex items-center mb-2">
                  <AlertTriangle className="w-5 h-5 text-warning-600 mr-2" />
                  <h4 className="font-medium text-warning-900">EC2 Optimization</h4>
                </div>
                <p className="text-sm text-warning-700">
                  Consider using Spot Instances for non-critical workloads to save up to 90% on EC2 costs.
                </p>
                <div className="mt-3 text-sm font-medium text-warning-800">
                  Potential savings: $135/month
                </div>
              </div>

              <div className="p-4 border border-success-200 rounded-lg bg-success-50">
                <div className="flex items-center mb-2">
                  <TrendingDown className="w-5 h-5 text-success-600 mr-2" />
                  <h4 className="font-medium text-success-900">S3 Lifecycle</h4>
                </div>
                <p className="text-sm text-success-700">
                  Implement S3 lifecycle policies to move infrequently accessed data to cheaper storage tiers.
                </p>
                <div className="mt-3 text-sm font-medium text-success-800">
                  Potential savings: $45/month
                </div>
              </div>

              <div className="p-4 border border-primary-200 rounded-lg bg-primary-50">
                <div className="flex items-center mb-2">
                  <BarChart3 className="w-5 h-5 text-primary-600 mr-2" />
                  <h4 className="font-medium text-primary-900">RDS Scaling</h4>
                </div>
                <p className="text-sm text-primary-700">
                  Enable RDS auto-scaling during peak hours and scale down during off-peak to optimize costs.
                </p>
                <div className="mt-3 text-sm font-medium text-primary-800">
                  Potential savings: $80/month
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Cost;
