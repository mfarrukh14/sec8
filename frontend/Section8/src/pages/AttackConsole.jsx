import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Target, 
  Settings, 
  Play, 
  Square, 
  AlertTriangle,
  Globe,
  Activity,
  Clock,
  BarChart3
} from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { dosService } from '../services/authService';
import toast from 'react-hot-toast';

const AttackConsole = () => {
  const { attacks, connected } = useSocket();
  const [activeTab, setActiveTab] = useState('http-flood');
  const [loading, setLoading] = useState(false);
  
  // HTTP Flood Form
  const [httpForm, setHttpForm] = useState({
    target: 'http://localhost:8080',
    threads: 10,
    duration: 30000,
    requestsPerSecond: 100,
    headers: {}
  });

  // SYN Flood Form
  const [synForm, setSynForm] = useState({
    target: '127.0.0.1',
    port: 80,
    packets: 1000,
    duration: 30000
  });

  // UDP Flood Form
  const [udpForm, setUdpForm] = useState({
    target: '127.0.0.1',
    port: 53,
    packets: 500,
    packetSize: 512,
    duration: 30000
  });

  const attackTypes = [
    {
      id: 'http-flood',
      name: 'HTTP/HTTPS Flood',
      icon: Globe,
      description: 'Overwhelm HTTP/HTTPS servers with requests',
      color: 'neon-green'
    },
    {
      id: 'syn-flood',
      name: 'SYN Flood',
      icon: Activity,
      description: 'TCP SYN packet flooding attack',
      color: 'neon-blue'
    },
    {
      id: 'udp-flood',
      name: 'UDP Flood',
      icon: BarChart3,
      description: 'UDP packet flooding attack',
      color: 'neon-purple'
    }
  ];

  const handleHttpSubmit = async (e) => {
    e.preventDefault();
    if (!connected) {
      toast.error('Not connected to backend');
      return;
    }

    setLoading(true);
    try {
      console.log('Sending HTTP flood request with data:', httpForm);
      const response = await dosService.startHttpFlood(httpForm);
      if (response.success) {
        toast.success(`HTTP Flood attack started: ${response.data.attackId}`);
      }
    } catch (error) {
      console.error('HTTP Flood Error:', error);
      console.error('Error response:', error.response?.data);
      toast.error(error.response?.data?.message || 'Failed to start attack');
    } finally {
      setLoading(false);
    }
  };

  const handleSynSubmit = async (e) => {
    e.preventDefault();
    if (!connected) {
      toast.error('Not connected to backend');
      return;
    }

    setLoading(true);
    try {
      const response = await dosService.startSynFlood(synForm);
      if (response.success) {
        toast.success(`SYN Flood attack started: ${response.data.attackId}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to start attack');
    } finally {
      setLoading(false);
    }
  };

  const handleUdpSubmit = async (e) => {
    e.preventDefault();
    if (!connected) {
      toast.error('Not connected to backend');
      return;
    }

    setLoading(true);
    try {
      const response = await dosService.startUdpFlood(udpForm);
      if (response.success) {
        toast.success(`UDP Flood attack started: ${response.data.attackId}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to start attack');
    } finally {
      setLoading(false);
    }
  };

  const handleStopAttack = async (attackId) => {
    try {
      const response = await dosService.stopAttack(attackId);
      if (response.success) {
        toast.success('Attack stopped successfully');
      }
    } catch (error) {
      toast.error('Failed to stop attack');
    }
  };

  const activeAttacks = attacks.filter(attack => attack.status === 'running');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-cyber font-bold text-neon-green">
            ATTACK CONSOLE
          </h1>
          <p className="text-gray-400 mt-1">DOS attack simulation and testing</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className={`flex items-center space-x-2 px-3 py-1 rounded-lg ${
            connected ? 'bg-neon-green/20 border border-neon-green/50' : 'bg-red-500/20 border border-red-500/50'
          }`}>
            <div className={`w-2 h-2 rounded-full ${connected ? 'bg-neon-green' : 'bg-red-500'} animate-pulse`}></div>
          </div>
          
          {activeAttacks.length > 0 && (
            <div className="flex items-center space-x-2 px-3 py-1 rounded-lg bg-yellow-500/20 border border-yellow-500/50">
              <Zap className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-mono text-yellow-500">
                {activeAttacks.length} ACTIVE
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Warning Banner */}
      <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-lg">
        <div className="flex items-center space-x-3">
          <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0" />
          <div>
            <p className="text-red-400 font-bold">⚠️ LIMITED USE ONLY</p>
            <p className="text-red-300 text-sm">
              Abusing or overusing the system may result in the signature being detected and blocked by external services.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attack Configuration */}
        <div className="lg:col-span-2">
          <div className="cyber-card p-6 rounded-lg">
            {/* Attack Type Tabs */}
            <div className="flex space-x-1 mb-6 bg-dark-200 p-1 rounded-lg">
              {attackTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setActiveTab(type.id)}
                  className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-all ${
                    activeTab === type.id
                      ? `bg-${type.color}/20 text-${type.color} border border-${type.color}/50`
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <type.icon className="w-5 h-5" />
                  <span className="font-mono text-sm">{type.name}</span>
                </button>
              ))}
            </div>

            {/* HTTP Flood Form */}
            {activeTab === 'http-flood' && (
              <form onSubmit={handleHttpSubmit} className="space-y-6">
                <div>
                  <label className="block text-neon-green text-sm font-mono mb-2">
                    TARGET URL (HTTP/HTTPS)
                  </label>
                  <input
                    type="url"
                    value={httpForm.target}
                    onChange={(e) => setHttpForm(prev => ({ ...prev, target: e.target.value }))}
                    className="cyber-input w-full px-4 py-3 rounded-lg"
                    placeholder="https://target-server.com or http://target-server.com"
                    required
                  />
                  <p className="text-gray-400 text-xs mt-1">
                    Supports both HTTP and HTTPS protocols. Only test against authorized targets (localhost, private IPs)
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neon-green text-sm font-mono mb-2">
                      THREADS
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={httpForm.threads}
                      onChange={(e) => setHttpForm(prev => ({ ...prev, threads: parseInt(e.target.value) }))}
                      className="cyber-input w-full px-4 py-3 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-neon-green text-sm font-mono mb-2">
                      REQUESTS/SEC
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={httpForm.requestsPerSecond}
                      onChange={(e) => setHttpForm(prev => ({ ...prev, requestsPerSecond: parseInt(e.target.value) }))}
                      className="cyber-input w-full px-4 py-3 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-neon-green text-sm font-mono mb-2">
                    DURATION (seconds)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={httpForm.duration / 1000}
                    onChange={(e) => setHttpForm(prev => ({ ...prev, duration: parseInt(e.target.value) * 1000 }))}
                    className="cyber-input w-full px-4 py-3 rounded-lg"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !connected}
                  className="cyber-button w-full py-3 px-6 rounded-lg font-mono font-bold disabled:opacity-50"
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="loading-spinner w-4 h-4"></div>
                      <span>LAUNCHING...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <Play className="w-5 h-5" />
                      <span>LAUNCH HTTP/HTTPS FLOOD</span>
                    </div>
                  )}
                </button>
              </form>
            )}

            {/* SYN Flood Form */}
            {activeTab === 'syn-flood' && (
              <form onSubmit={handleSynSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neon-blue text-sm font-mono mb-2">
                      TARGET IP
                    </label>
                    <input
                      type="text"
                      value={synForm.target}
                      onChange={(e) => setSynForm(prev => ({ ...prev, target: e.target.value }))}
                      className="cyber-input w-full px-4 py-3 rounded-lg"
                      placeholder="127.0.0.1"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-neon-blue text-sm font-mono mb-2">
                      PORT
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="65535"
                      value={synForm.port}
                      onChange={(e) => setSynForm(prev => ({ ...prev, port: parseInt(e.target.value) }))}
                      className="cyber-input w-full px-4 py-3 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neon-blue text-sm font-mono mb-2">
                      PACKETS
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10000"
                      value={synForm.packets}
                      onChange={(e) => setSynForm(prev => ({ ...prev, packets: parseInt(e.target.value) }))}
                      className="cyber-input w-full px-4 py-3 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-neon-blue text-sm font-mono mb-2">
                      DURATION (seconds)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="300"
                      value={synForm.duration / 1000}
                      onChange={(e) => setSynForm(prev => ({ ...prev, duration: parseInt(e.target.value) * 1000 }))}
                      className="cyber-input w-full px-4 py-3 rounded-lg"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !connected}
                  className="cyber-button w-full py-3 px-6 rounded-lg font-mono font-bold disabled:opacity-50"
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="loading-spinner w-4 h-4"></div>
                      <span>LAUNCHING...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <Play className="w-5 h-5" />
                      <span>LAUNCH SYN FLOOD</span>
                    </div>
                  )}
                </button>
              </form>
            )}

            {/* UDP Flood Form */}
            {activeTab === 'udp-flood' && (
              <form onSubmit={handleUdpSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-purple-400 text-sm font-mono mb-2">
                      TARGET IP
                    </label>
                    <input
                      type="text"
                      value={udpForm.target}
                      onChange={(e) => setUdpForm(prev => ({ ...prev, target: e.target.value }))}
                      className="cyber-input w-full px-4 py-3 rounded-lg"
                      placeholder="127.0.0.1"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-purple-400 text-sm font-mono mb-2">
                      PORT
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="65535"
                      value={udpForm.port}
                      onChange={(e) => setUdpForm(prev => ({ ...prev, port: parseInt(e.target.value) }))}
                      className="cyber-input w-full px-4 py-3 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-purple-400 text-sm font-mono mb-2">
                      PACKETS
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10000"
                      value={udpForm.packets}
                      onChange={(e) => setUdpForm(prev => ({ ...prev, packets: parseInt(e.target.value) }))}
                      className="cyber-input w-full px-4 py-3 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-purple-400 text-sm font-mono mb-2">
                      PACKET SIZE
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="65507"
                      value={udpForm.packetSize}
                      onChange={(e) => setUdpForm(prev => ({ ...prev, packetSize: parseInt(e.target.value) }))}
                      className="cyber-input w-full px-4 py-3 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-purple-400 text-sm font-mono mb-2">
                      DURATION (seconds)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="300"
                      value={udpForm.duration / 1000}
                      onChange={(e) => setUdpForm(prev => ({ ...prev, duration: parseInt(e.target.value) * 1000 }))}
                      className="cyber-input w-full px-4 py-3 rounded-lg"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !connected}
                  className="cyber-button w-full py-3 px-6 rounded-lg font-mono font-bold disabled:opacity-50"
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="loading-spinner w-4 h-4"></div>
                      <span>LAUNCHING...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <Play className="w-5 h-5" />
                      <span>LAUNCH UDP FLOOD</span>
                    </div>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Active Attacks Panel */}
        <div>
          <div className="cyber-card p-6 rounded-lg">
            <h3 className="text-lg font-bold text-neon-green mb-4">Active Attacks</h3>
            
            {activeAttacks.length === 0 ? (
              <div className="text-center py-8">
                <Target className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">No active attacks</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeAttacks.map((attack) => (
                  <div key={attack.id} className="bg-dark-200/50 p-4 rounded-lg border border-neon-green/20">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-neon-green rounded-full animate-pulse"></div>
                        <span className="font-mono text-xs text-neon-green uppercase">
                          {attack.type}
                        </span>
                      </div>
                      <button
                        onClick={() => handleStopAttack(attack.id)}
                        className="p-1 hover:bg-red-500/20 rounded text-red-500 hover:text-red-400"
                        title="Stop Attack"
                      >
                        <Square className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="space-y-2 text-xs">
                      <div>
                        <p className="text-gray-400">Target</p>
                        <p className="text-white font-mono truncate">{attack.target}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-gray-400">Requests</p>
                          <p className="text-neon-green font-mono">{attack.requests || 0}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Errors</p>
                          <p className="text-red-500 font-mono">{attack.errors || 0}</p>
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-gray-400">Duration</p>
                        <p className="text-yellow-500 font-mono">
                          {Math.floor((Date.now() - new Date(attack.startTime).getTime()) / 1000)}s
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttackConsole;
