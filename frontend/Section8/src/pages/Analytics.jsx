import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  Download, 
  Filter,
  Calendar,
  Activity,
  Target,
  Clock
} from 'lucide-react';
import { analyticsService } from '../services/authService';

const Analytics = () => {
  const [timeframe, setTimeframe] = useState('24h');
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const timeframes = [
    { value: '1h', label: '1 Hour' },
    { value: '24h', label: '24 Hours' },
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' }
  ];

  const colors = ['#00ff41', '#00d4ff', '#bf00ff', '#ff0080', '#ff8000'];

  useEffect(() => {
    fetchAnalytics();
  }, [timeframe]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [summaryResponse, historyResponse] = await Promise.all([
        analyticsService.getSummary(timeframe),
        analyticsService.getHistory({ limit: 50 })
      ]);
      
      setSummary(summaryResponse.data);
      setHistory(historyResponse.data.attacks);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await analyticsService.exportReport({ format: 'json' });
      const blob = new Blob([JSON.stringify(response, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `section8-report-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting report:', error);
    }
  };

  const attackTypeData = summary?.summary?.attacksByType ? 
    Object.entries(summary.summary.attacksByType).map(([type, count]) => ({
      name: type.replace('-', ' ').toUpperCase(),
      value: count
    })) : [];

  const recentAttacksData = history.slice(0, 10).map((attack, index) => ({
    name: `Attack ${index + 1}`,
    requests: attack.requests || 0,
    errors: attack.errors || 0,
    duration: Math.floor((new Date(attack.endTime) - new Date(attack.startTime)) / 1000)
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner w-8 h-8"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-cyber font-bold text-neon-green">
            ANALYTICS
          </h1>
          <p className="text-gray-400 mt-1">Attack statistics and performance metrics</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="cyber-input px-4 py-2 rounded-lg bg-dark-200 border border-neon-green/30"
          >
            {timeframes.map(tf => (
              <option key={tf.value} value={tf.value}>{tf.label}</option>
            ))}
          </select>
          
          <button
            onClick={handleExport}
            className="cyber-button px-4 py-2 rounded-lg font-mono text-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            EXPORT
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="cyber-card p-6 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <Activity className="w-8 h-8 text-neon-green" />
            <span className="text-2xl font-bold text-neon-green">
              {summary?.summary?.totalAttacks || 0}
            </span>
          </div>
          <h3 className="text-white font-medium">Total Attacks</h3>
          <p className="text-gray-400 text-sm">Last {timeframe}</p>
        </div>

        <div className="cyber-card p-6 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <Target className="w-8 h-8 text-neon-blue" />
            <span className="text-2xl font-bold text-neon-blue">
              {summary?.summary?.totalRequests || 0}
            </span>
          </div>
          <h3 className="text-white font-medium">Total Requests</h3>
          <p className="text-gray-400 text-sm">Sent to targets</p>
        </div>

        <div className="cyber-card p-6 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <TrendingUp className="w-8 h-8 text-neon-green" />
            <span className="text-2xl font-bold text-neon-green">
              {summary?.summary?.totalAttacks > 0 
                ? Math.round((summary.summary.successfulAttacks / summary.summary.totalAttacks) * 100)
                : 0}%
            </span>
          </div>
          <h3 className="text-white font-medium">Success Rate</h3>
          <p className="text-gray-400 text-sm">Completed attacks</p>
        </div>

        <div className="cyber-card p-6 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <Clock className="w-8 h-8 text-yellow-500" />
            <span className="text-xl font-bold text-yellow-500">
              {summary?.summary?.averageDuration 
                ? `${Math.round(summary.summary.averageDuration / 1000)}s`
                : '0s'}
            </span>
          </div>
          <h3 className="text-white font-medium">Avg Duration</h3>
          <p className="text-gray-400 text-sm">Per attack</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attack Types Distribution */}
        <div className="cyber-card p-6 rounded-lg">
          <h3 className="text-xl font-bold text-neon-green mb-6">Attack Types</h3>
          
          {attackTypeData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={attackTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {attackTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No data available
            </div>
          )}
        </div>

        {/* Recent Attacks Performance */}
        <div className="cyber-card p-6 rounded-lg">
          <h3 className="text-xl font-bold text-neon-green mb-6">Recent Performance</h3>
          
          {recentAttacksData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recentAttacksData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="name" stroke="#00ff41" />
                  <YAxis stroke="#00ff41" />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#000',
                      border: '1px solid #00ff41',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="requests" fill="#00ff41" />
                  <Bar dataKey="errors" fill="#ff0080" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              No recent attacks
            </div>
          )}
        </div>
      </div>

      {/* Recent Attacks Table */}
      <div className="cyber-card p-6 rounded-lg">
        <h3 className="text-xl font-bold text-neon-green mb-6">Recent Attacks</h3>
        
        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neon-green/30">
                  <th className="text-left py-3 px-4 text-neon-green font-mono">TYPE</th>
                  <th className="text-left py-3 px-4 text-neon-green font-mono">TARGET</th>
                  <th className="text-left py-3 px-4 text-neon-green font-mono">REQUESTS</th>
                  <th className="text-left py-3 px-4 text-neon-green font-mono">ERRORS</th>
                  <th className="text-left py-3 px-4 text-neon-green font-mono">DURATION</th>
                  <th className="text-left py-3 px-4 text-neon-green font-mono">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 10).map((attack) => (
                  <tr key={attack.id} className="border-b border-gray-700 hover:bg-dark-200/30">
                    <td className="py-3 px-4">
                      <span className="text-neon-blue font-mono uppercase text-xs">
                        {attack.type}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-white font-mono text-xs truncate max-w-32 block">
                        {attack.target}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-neon-green font-mono">
                        {attack.requests || 0}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-red-500 font-mono">
                        {attack.errors || 0}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-yellow-500 font-mono">
                        {attack.endTime ? 
                          `${Math.floor((new Date(attack.endTime) - new Date(attack.startTime)) / 1000)}s` :
                          'N/A'
                        }
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block w-2 h-2 rounded-full mr-2 ${
                        attack.status === 'stopped' ? 'bg-gray-500' : 'bg-neon-green animate-pulse'
                      }`}></span>
                      <span className={`text-xs font-mono uppercase ${
                        attack.status === 'stopped' ? 'text-gray-400' : 'text-neon-green'
                      }`}>
                        {attack.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400">
            No attack history available
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
