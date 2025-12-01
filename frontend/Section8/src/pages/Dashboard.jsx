import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Zap, 
  Shield, 
  AlertTriangle, 
  TrendingUp, 
  Clock,
  Target,
  Cpu,
  HardDrive,
  Wifi,
  Square,
  Play
} from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { dosService, analyticsService } from '../services/authService';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { connected, attacks } = useSocket();
  const [systemStats, setSystemStats] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsResponse, summaryResponse, attacksResponse] = await Promise.all([
          dosService.getSystemStats(),
          analyticsService.getSummary('24h'),
          dosService.getActiveAttacks()
        ]);
        
        setSystemStats(statsResponse.data);
        setSummary(summaryResponse.data);
        
        // Update attacks if we got any from the API
        if (attacksResponse.data && Array.isArray(attacksResponse.data)) {
          // Only update if we don't have attacks from socket yet
          if (attacks.length === 0) {
            // This would need to be handled via the socket context
            console.log('Initial attacks from API:', attacksResponse.data);
          }
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const activeAttacks = attacks.filter(attack => attack.status === 'running');
  const completedAttacks = attacks.filter(attack => attack.status === 'stopped');

  const handleStopAttack = async (attackId) => {
    try {
      const response = await dosService.stopAttack(attackId);
      if (response.success) {
        toast.success('Attack stopped successfully');
      }
    } catch (error) {
      toast.error('Failed to stop attack');
      console.error('Error stopping attack:', error);
    }
  };

  const handleEmergencyStop = async () => {
    try {
      const response = await dosService.emergencyStop();
      if (response.success) {
        toast.success('All attacks stopped');
      }
    } catch (error) {
      toast.error('Failed to stop all attacks');
      console.error('Error stopping all attacks:', error);
    }
  };

  const formatUptime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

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
            DASHBOARD
          </h1>
          <p className="text-gray-400 mt-1">System overview and real-time status</p>
        </div>
      
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Active Attacks */}
        <div className="cyber-card p-6 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <Zap className="w-8 h-8 text-neon-green" />
            <span className="text-2xl font-bold text-neon-green">
              {activeAttacks.length}
            </span>
          </div>
          <h3 className="text-white font-medium">Active Attacks</h3>
          <p className="text-gray-400 text-sm">Currently running</p>
        </div>

        {/* Total Attacks Today */}
        <div className="cyber-card p-6 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <Target className="w-8 h-8 text-neon-blue" />
            <span className="text-2xl font-bold text-neon-blue">
              {summary?.summary?.totalAttacks || 0}
            </span>
          </div>
          <h3 className="text-white font-medium">Today's Tests</h3>
          <p className="text-gray-400 text-sm">Last 24 hours</p>
        </div>

        {/* Success Rate */}
        <div className="cyber-card p-6 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <Shield className="w-8 h-8 text-neon-green" />
            <span className="text-2xl font-bold text-neon-green">
              {summary?.summary?.totalAttacks > 0 
                ? Math.round((summary.summary.successfulAttacks / summary.summary.totalAttacks) * 100)
                : 0}%
            </span>
          </div>
          <h3 className="text-white font-medium">Success Rate</h3>
          <p className="text-gray-400 text-sm">Attack completion</p>
        </div>

        {/* System Uptime */}
        <div className="cyber-card p-6 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <Clock className="w-8 h-8 text-yellow-500" />
            <span className="text-xl font-bold text-yellow-500">
              {systemStats ? formatUptime(systemStats.uptime) : '0h 0m'}
            </span>
          </div>
          <h3 className="text-white font-medium">System Uptime</h3>
          <p className="text-gray-400 text-sm">Since last restart</p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Attacks Panel */}
        <div className="lg:col-span-2">
          <div className="cyber-card p-6 rounded-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-neon-green">Active Attacks</h2>
              <div className="flex items-center space-x-4">
                {activeAttacks.length > 0 && (
                  <button
                    onClick={handleEmergencyStop}
                    className="flex items-center space-x-2 px-3 py-1 bg-red-500/20 border border-red-500/30 rounded-lg text-red-500 hover:bg-red-500/30 transition-colors text-sm"
                  >
                    <Square className="w-4 h-4" />
                    <span>Stop All</span>
                  </button>
                )}
                <Activity className="w-6 h-6 text-neon-green animate-pulse" />
              </div>
            </div>

            {activeAttacks.length === 0 ? (
              <div className="text-center py-12">
                <Zap className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No active attacks</p>
                <p className="text-gray-500 text-sm">Start a DOS test from the Attack Console</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeAttacks.map((attack) => (
                  <div key={attack.id} className="bg-dark-200/50 p-4 rounded-lg border border-neon-green/20">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 bg-neon-green rounded-full animate-pulse"></div>
                        <span className="font-mono text-neon-green uppercase">{attack.type}</span>
                        <span className="text-xs text-gray-500 font-mono">{attack.id.slice(0, 8)}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-400">
                          {new Date(attack.startTime).toLocaleTimeString()}
                        </span>
                        <button
                          onClick={() => handleStopAttack(attack.id)}
                          className="flex items-center space-x-1 px-2 py-1 bg-red-500/20 border border-red-500/30 rounded text-red-500 hover:bg-red-500/30 transition-colors text-xs"
                        >
                          <Square className="w-3 h-3" />
                          <span>Stop</span>
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                      <div>
                        <p className="text-gray-400">Target</p>
                        <p className="text-white font-mono text-xs truncate" title={attack.target}>{attack.target}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Requests</p>
                        <p className="text-neon-green font-mono">{attack.requests || 0}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Responses</p>
                        <p className="text-neon-blue font-mono">{attack.responses || 0}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Errors</p>
                        <p className="text-red-500 font-mono">{attack.errors || 0}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Duration</p>
                        <p className="text-yellow-500 font-mono">
                          {Math.floor((Date.now() - new Date(attack.startTime).getTime()) / 1000)}s
                        </p>
                      </div>
                    </div>
                    
                    {attack.params && (
                      <div className="mt-2 pt-2 border-t border-gray-700/50">
                        <div className="grid grid-cols-3 gap-4 text-xs">
                          <div>
                            <span className="text-gray-400">Threads: </span>
                            <span className="text-white">{attack.params.threads}</span>
                          </div>
                          <div>
                            <span className="text-gray-400">RPS: </span>
                            <span className="text-white">{attack.params.requestsPerSecond}</span>
                          </div>
                          <div>
                            <span className="text-gray-400">Data: </span>
                            <span className="text-white">{formatBytes(attack.bytesTransferred || 0)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* System Resources */}
        <div className="space-y-6">
          {/* System Performance */}
          <div className="cyber-card p-6 rounded-lg">
            <h3 className="text-lg font-bold text-neon-green mb-4">System Resources</h3>
            
            {systemStats && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Cpu className="w-4 h-4 text-neon-blue" />
                      <span className="text-sm text-gray-300">Memory</span>
                    </div>
                    <span className="text-sm text-neon-blue font-mono">
                      {formatBytes(systemStats.memoryUsage.used)}
                    </span>
                  </div>
                  <div className="w-full bg-dark-300 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-neon-blue to-neon-green h-2 rounded-full"
                      style={{ 
                        width: `${(systemStats.memoryUsage.used / systemStats.memoryUsage.total) * 100}%` 
                      }}
                    ></div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">Requests</p>
                    <p className="text-neon-green font-mono">{systemStats.totalRequests}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Data</p>
                    <p className="text-neon-blue font-mono">{formatBytes(systemStats.totalBytes)}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div className="cyber-card p-6 rounded-lg">
            <h3 className="text-lg font-bold text-neon-green mb-4">Quick Stats</h3>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">Attack Types</span>
                <span className="text-neon-green font-mono">
                  {summary?.summary?.attacksByType ? Object.keys(summary.summary.attacksByType).length : 0}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">Total Requests</span>
                <span className="text-neon-blue font-mono">
                  {summary?.summary?.totalRequests || 0}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">Average Duration</span>
                <span className="text-yellow-500 font-mono">
                  {summary?.summary?.averageDuration ? 
                    `${Math.round(summary.summary.averageDuration / 1000)}s` : '0s'}
                </span>
              </div>
            </div>
          </div>

          {/* Security Alert */}
          <div className="bg-yellow-500/10 border border-yellow-500/30 p-4 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              <span className="text-yellow-500 font-bold text-sm">SECURITY NOTICE</span>
            </div>
            <p className="text-yellow-100 text-sm">
              This tool is for authorized penetration testing only. Ensure you have proper authorization before conducting any attacks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
