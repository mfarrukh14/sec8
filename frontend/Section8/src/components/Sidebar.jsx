import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  BarChart3, 
  Zap, 
  Activity, 
  Settings, 
  ChevronLeft,
  Shield,
  Target,
  TrendingUp
} from 'lucide-react';

const Sidebar = ({ isOpen }) => {
  const navItems = [
    {
      path: '/dashboard',
      icon: BarChart3,
      label: 'Dashboard',
      description: 'System Overview'
    },
    {
      path: '/attack',
      icon: Zap,
      label: 'Attack Console',
      description: 'Launch DOS Tests'
    },
    {
      path: '/analytics',
      icon: TrendingUp,
      label: 'Analytics',
      description: 'Attack Reports'
    },
    {
      path: '/settings',
      icon: Settings,
      label: 'Settings',
      description: 'Configuration'
    }
  ];

  return (
    <aside className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-black/90 backdrop-blur-md border-r border-neon-green/30 transition-all duration-300 z-40 ${
      isOpen ? 'w-64' : 'w-16'
    }`}>
      <div className="p-4">
        {/* Collapse button */}
        <div className="flex justify-end mb-6">
          <ChevronLeft className={`w-5 h-5 text-neon-green transition-transform duration-300 ${
            !isOpen ? 'rotate-180' : ''
          }`} />
        </div>

        {/* Navigation */}
        <nav className="space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `group flex items-center p-3 rounded-lg transition-all duration-300 ${
                  isActive
                    ? 'bg-neon-green/20 border border-neon-green/50 shadow-neon'
                    : 'hover:bg-neon-green/10 border border-transparent'
                }`
              }
            >
              <item.icon className="w-6 h-6 text-neon-green" />
              
              {isOpen && (
                <div className="ml-3 overflow-hidden">
                  <p className="text-neon-green font-medium text-sm">
                    {item.label}
                  </p>
                  <p className="text-gray-400 text-xs">
                    {item.description}
                  </p>
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        {/* System Status (when expanded) */}
        {isOpen && (
          <div className="mt-8 p-3 bg-dark-200/50 rounded-lg border border-neon-green/20">
            <div className="flex items-center space-x-2 mb-2">
              <Shield className="w-4 h-4 text-neon-green" />
              <span className="text-xs font-mono text-neon-green uppercase">
                Security Status
              </span>
            </div>
            
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Firewall:</span>
                <span className="text-neon-green">ACTIVE</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">VPN:</span>
                <span className="text-neon-green">SECURED</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Auth:</span>
                <span className="text-neon-green">VERIFIED</span>
              </div>
            </div>
          </div>
        )}

        {/* Warning Notice (when expanded) */}
        {isOpen && (
          <div className="mt-4 p-3 bg-red-500/10 rounded-lg border border-red-500/30">
            <div className="flex items-center space-x-2 mb-2">
              <Target className="w-4 h-4 text-red-500" />
              <span className="text-xs font-mono text-red-500 uppercase">
                Warning
              </span>
            </div>
            <p className="text-xs text-gray-300">
              Beta Release, may cause unexpected issues. Use responsibly.
            </p>
            <p className="text-xs text-gray-300">
            </p>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
