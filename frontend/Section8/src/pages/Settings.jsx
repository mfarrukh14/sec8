import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Shield, 
  Globe, 
  Bell, 
  Lock,
  Save,
  AlertTriangle,
  Info
} from 'lucide-react';
import toast from 'react-hot-toast';

const Settings = () => {
  const [settings, setSettings] = useState({
    // Security Settings
    maxConcurrentAttacks: 5,
    maxAttackDuration: 300,
    maxThreadsPerAttack: 100,
    whitelistDomains: 'localhost,127.0.0.1,testserver.local',
    
    // Notification Settings
    enableRealTimeNotifications: true,
    enableAttackAlerts: true,
    enableSystemAlerts: true,
    
    // Performance Settings
    requestTimeout: 5000,
    retryAttempts: 3,
    logLevel: 'info',
    
    // UI Settings
    theme: 'cyber-green',
    showWarnings: true,
    enableAnimations: true
  });

  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-cyber font-bold text-neon-green">
            SETTINGS
          </h1>
          <p className="text-gray-400 mt-1">System configuration and preferences</p>
        </div>
        
        <button
          onClick={handleSave}
          disabled={loading}
          className="cyber-button px-6 py-3 rounded-lg font-mono font-bold disabled:opacity-50"
        >
          {loading ? (
            <div className="flex items-center space-x-2">
              <div className="loading-spinner w-4 h-4"></div>
              <span>SAVING...</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Save className="w-5 h-5" />
              <span>SAVE SETTINGS</span>
            </div>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Security Settings */}
        <div className="cyber-card p-6 rounded-lg">
          <div className="flex items-center space-x-3 mb-6">
            <Shield className="w-6 h-6 text-neon-green" />
            <h2 className="text-xl font-bold text-neon-green">Security</h2>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-neon-green text-sm font-mono mb-2">
                MAX CONCURRENT ATTACKS
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={settings.maxConcurrentAttacks}
                onChange={(e) => handleInputChange('maxConcurrentAttacks', parseInt(e.target.value))}
                className="cyber-input w-full px-4 py-3 rounded-lg"
              />
              <p className="text-gray-400 text-xs mt-1">
                Maximum number of simultaneous attacks per user
              </p>
            </div>

            <div>
              <label className="block text-neon-green text-sm font-mono mb-2">
                MAX ATTACK DURATION (seconds)
              </label>
              <input
                type="number"
                min="1"
                max="600"
                value={settings.maxAttackDuration}
                onChange={(e) => handleInputChange('maxAttackDuration', parseInt(e.target.value))}
                className="cyber-input w-full px-4 py-3 rounded-lg"
              />
              <p className="text-gray-400 text-xs mt-1">
                Maximum duration for any single attack
              </p>
            </div>

            <div>
              <label className="block text-neon-green text-sm font-mono mb-2">
                MAX THREADS PER ATTACK
              </label>
              <input
                type="number"
                min="1"
                max="200"
                value={settings.maxThreadsPerAttack}
                onChange={(e) => handleInputChange('maxThreadsPerAttack', parseInt(e.target.value))}
                className="cyber-input w-full px-4 py-3 rounded-lg"
              />
              <p className="text-gray-400 text-xs mt-1">
                Maximum number of threads for each attack
              </p>
            </div>

            <div>
              <label className="block text-neon-green text-sm font-mono mb-2">
                WHITELIST DOMAINS
              </label>
              <textarea
                value={settings.whitelistDomains}
                onChange={(e) => handleInputChange('whitelistDomains', e.target.value)}
                className="cyber-input w-full px-4 py-3 rounded-lg h-24 resize-none"
                placeholder="localhost,127.0.0.1,testserver.local"
              />
              <p className="text-gray-400 text-xs mt-1">
                Comma-separated list of allowed target domains/IPs
              </p>
            </div>
          </div>
        </div>

        {/* Performance Settings */}
        <div className="cyber-card p-6 rounded-lg">
          <div className="flex items-center space-x-3 mb-6">
            <SettingsIcon className="w-6 h-6 text-neon-blue" />
            <h2 className="text-xl font-bold text-neon-blue">Performance</h2>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-neon-blue text-sm font-mono mb-2">
                REQUEST TIMEOUT (ms)
              </label>
              <input
                type="number"
                min="1000"
                max="30000"
                value={settings.requestTimeout}
                onChange={(e) => handleInputChange('requestTimeout', parseInt(e.target.value))}
                className="cyber-input w-full px-4 py-3 rounded-lg"
              />
              <p className="text-gray-400 text-xs mt-1">
                Timeout for individual HTTP requests
              </p>
            </div>

            <div>
              <label className="block text-neon-blue text-sm font-mono mb-2">
                RETRY ATTEMPTS
              </label>
              <input
                type="number"
                min="0"
                max="10"
                value={settings.retryAttempts}
                onChange={(e) => handleInputChange('retryAttempts', parseInt(e.target.value))}
                className="cyber-input w-full px-4 py-3 rounded-lg"
              />
              <p className="text-gray-400 text-xs mt-1">
                Number of retry attempts for failed requests
              </p>
            </div>

            <div>
              <label className="block text-neon-blue text-sm font-mono mb-2">
                LOG LEVEL
              </label>
              <select
                value={settings.logLevel}
                onChange={(e) => handleInputChange('logLevel', e.target.value)}
                className="cyber-input w-full px-4 py-3 rounded-lg"
              >
                <option value="error">Error</option>
                <option value="warn">Warning</option>
                <option value="info">Info</option>
                <option value="debug">Debug</option>
              </select>
              <p className="text-gray-400 text-xs mt-1">
                Minimum log level to record
              </p>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="cyber-card p-6 rounded-lg">
          <div className="flex items-center space-x-3 mb-6">
            <Bell className="w-6 h-6 text-yellow-500" />
            <h2 className="text-xl font-bold text-yellow-500">Notifications</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Real-time Notifications</p>
                <p className="text-gray-400 text-sm">Show live attack updates</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableRealTimeNotifications}
                  onChange={(e) => handleInputChange('enableRealTimeNotifications', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neon-green"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Attack Alerts</p>
                <p className="text-gray-400 text-sm">Notify when attacks start/stop</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableAttackAlerts}
                  onChange={(e) => handleInputChange('enableAttackAlerts', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neon-green"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">System Alerts</p>
                <p className="text-gray-400 text-sm">System errors and warnings</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableSystemAlerts}
                  onChange={(e) => handleInputChange('enableSystemAlerts', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neon-green"></div>
              </label>
            </div>
          </div>
        </div>

        {/* UI Settings */}
        <div className="cyber-card p-6 rounded-lg">
          <div className="flex items-center space-x-3 mb-6">
            <Globe className="w-6 h-6 text-purple-400" />
            <h2 className="text-xl font-bold text-purple-400">Interface</h2>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-purple-400 text-sm font-mono mb-2">
                THEME
              </label>
              <select
                value={settings.theme}
                onChange={(e) => handleInputChange('theme', e.target.value)}
                className="cyber-input w-full px-4 py-3 rounded-lg"
              >
                <option value="cyber-green">Cyber Green</option>
                <option value="cyber-blue">Cyber Blue</option>
                <option value="cyber-purple">Cyber Purple</option>
                <option value="matrix">Matrix</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Show Security Warnings</p>
                <p className="text-gray-400 text-sm">Display ethical use reminders</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showWarnings}
                  onChange={(e) => handleInputChange('showWarnings', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neon-green"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Enable Animations</p>
                <p className="text-gray-400 text-sm">UI transition effects</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableAnimations}
                  onChange={(e) => handleInputChange('enableAnimations', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neon-green"></div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Important Notice */}
      <div className="bg-red-500/10 border border-red-500/30 p-6 rounded-lg">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-red-400 font-bold mb-2">⚠️ IMPORTANT LEGAL NOTICE</h3>
            <div className="text-red-300 text-sm space-y-2">
              <p>
                This tool is designed exclusively for authorized penetration testing and security research. 
                By using Section8, you agree to the following terms:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Only test against systems you own or have explicit written permission to test</li>
                <li>Comply with all applicable local, national, and international laws</li>
                <li>Use responsible disclosure practices for any vulnerabilities found</li>
                <li>Respect rate limits and target server resources</li>
                <li>Maintain detailed logs of all testing activities</li>
              </ul>
              <p className="font-bold">
                Unauthorized use of DOS attacks is illegal and may result in severe legal consequences including 
                criminal charges and civil liability. The developers of this tool are not responsible for any misuse.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="cyber-card p-6 rounded-lg">
        <div className="flex items-center space-x-3 mb-4">
          <Info className="w-6 h-6 text-neon-green" />
          <h3 className="text-lg font-bold text-neon-green">System Information</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-400">Version</p>
            <p className="text-white font-mono">Section8 v1.0.0</p>
          </div>
          <div>
            <p className="text-gray-400">Build</p>
            <p className="text-white font-mono">20250915-cyber</p>
          </div>
          <div>
            <p className="text-gray-400">Environment</p>
            <p className="text-white font-mono">Development</p>
          </div>
          <div>
            <p className="text-gray-400">License</p>
            <p className="text-white font-mono">Educational Use Only</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
