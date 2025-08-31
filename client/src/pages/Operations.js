import React, { useState, useEffect } from 'react';
import { Activity, Clock, CheckCircle, AlertCircle, XCircle } from 'lucide-react';

const Operations = () => {
  const [operations, setOperations] = useState([]);

  useEffect(() => {
    fetchOperations();
    // Poll for updates every 5 seconds
    const interval = setInterval(fetchOperations, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchOperations = async () => {
    try {
      const response = await fetch('/api/operations');
      const data = await response.json();
      setOperations(data);
    } catch (error) {
      console.error('Error fetching operations:', error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'running':
        return <Clock className="w-5 h-5 text-blue-600" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'running':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getOperationType = (type) => {
    switch (type) {
      case 'plan':
        return 'Terraform Plan';
      case 'apply':
        return 'Terraform Apply';
      case 'security_scan':
        return 'Security Scan';
      case 'cost_estimate':
        return 'Cost Estimate';
      default:
        return type;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Operations</h1>
        <p className="text-gray-600">History of all operations</p>
      </div>

      {/* Operations List */}
      <div className="bg-white rounded-lg shadow">
        {operations.length === 0 ? (
          <div className="p-8 text-center">
            <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No operations yet</h3>
            <p className="text-gray-500">Operations will appear here once you start using the system</p>
          </div>
        ) : (
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Operation
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Started
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Output
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {operations.map((operation) => (
                  <tr key={operation.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getStatusIcon(operation.status)}
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">
                            {getOperationType(operation.type)}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {operation.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(operation.status)}`}>
                        {operation.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(operation.startedAt)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {operation.output ? (
                        <pre className="whitespace-pre-wrap text-xs bg-gray-100 p-2 rounded">
                          {operation.output}
                        </pre>
                      ) : (
                        <span className="text-gray-400">No output yet</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Operations;
