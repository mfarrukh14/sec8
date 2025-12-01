import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Terminal from './components/Terminal';
import Dashboard from './pages/Dashboard';
import AttackConsole from './pages/AttackConsole';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Login from './pages/Login';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

function AppContent() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [terminalOpen, setTerminalOpen] = useState(false);

  if (!user) {
    return <Login />;
  }

  return (
    <SocketProvider>
      <div className="min-h-screen bg-black text-neon-green font-mono">
        {/* Matrix Rain Background Effect */}
        <div className="fixed inset-0 opacity-5 pointer-events-none">
          <div className="cyber-grid w-full h-full"></div>
        </div>
        
        {/* Main Layout */}
        <div className="relative z-10">
          <Header 
            onMenuClick={() => setSidebarOpen(!sidebarOpen)} 
            onTerminalClick={() => setTerminalOpen(!terminalOpen)}
          />
          
          <div className="flex">
            <Sidebar isOpen={sidebarOpen} />
            
            <main className={`flex-1 transition-all duration-300 ${
              sidebarOpen ? 'ml-64' : 'ml-16'
            }`}>
              <div className="p-6">
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/attack" element={<AttackConsole />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/settings" element={<Settings />} />
                </Routes>
              </div>
            </main>
          </div>
        </div>
        
        {/* Terminal Component */}
        <Terminal 
          isOpen={terminalOpen} 
          onClose={() => setTerminalOpen(false)} 
        />
        
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#000',
              color: '#00ff41',
              border: '1px solid #00ff41',
              fontFamily: 'JetBrains Mono, monospace'
            }
          }}
        />
      </div>
    </SocketProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
