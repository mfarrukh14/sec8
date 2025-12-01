import React from 'react';
import { Menu, Shield, AlertTriangle, User, LogOut, Terminal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const Header = ({ onMenuClick, onTerminalClick }) => {
  const { user, logout } = useAuth();
  const { connected } = useSocket();

  return (
    <header className="bg-black border-b border-neon-green/30 backdrop-blur-md">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left side */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onMenuClick}
            className="p-2 hover:bg-neon-green/10 rounded-lg transition-colors"
          >
            <Menu className="w-6 h-6 text-neon-green" />
          </button>
          
          <div className="flex items-center space-x-3">
            <div>
              <h1 className="text-2xl font-cyber font-bold text-neon-green">
                SECTION<span className="text-neon-blue">8</span>
              </h1>
              <p className="text-xs text-gray-400 uppercase tracking-wider">
                DDoS toolkit
              </p>
            </div>
          </div>
        </div>

        {/* Center - System Status */}
        <div className="hidden md:flex items-center space-x-6">
          Server: 
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full animate-pulse ${
              connected ? 'bg-neon-green shadow-neon' : 'bg-red-500 shadow-red-500/50'
            }`}></div>
            <span className={`text-sm font-mono ${
              connected ? 'text-neon-green' : 'text-red-500'
            }`}>
              {connected ? 'CONNECTED' : 'DISCONNECTED'}
            </span>
                      {/* Terminal Button */}
          <button
            onClick={onTerminalClick}
            className="flex p-2 hover:bg-neon-green/20 rounded-lg transition-colors group bg-gray-900/30"
            title="Open Terminal"
          >
            <Terminal className="w-5 h-5 text-gray-400 group-hover:text-neon-green" />
            OPEN TERMINAL
          </button>
          </div>
          
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-4">


          <div className="hidden sm:block text-right">
            <p className="text-sm font-mono text-neon-green">{user?.username}</p>
            <p className="text-xs text-gray-400 uppercase">{user?.role}</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <User className="w-5 h-5 text-neon-green" />
            <button
              onClick={logout}
              className="p-2 hover:bg-red-500/20 rounded-lg transition-colors group"
              title="Logout"
            >
              <LogOut className="w-5 h-5 text-gray-400 group-hover:text-red-500" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
