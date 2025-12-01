import React, { useState, useEffect, useRef } from 'react';
import { X, Minus, Maximize2, Minimize, RotateCcw, Terminal as TerminalIcon } from 'lucide-react';
import { dosService, analyticsService } from '../services/authService';
import { useSocket } from '../context/SocketContext';
import toast from 'react-hot-toast';

const Terminal = ({ isOpen, onClose }) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 900, height: 700 });
  const [position, setPosition] = useState({ x: 100, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  
  const terminalRef = useRef(null);
  const inputRef = useRef(null);
  const windowRef = useRef(null);
  const { attacks, connected } = useSocket();

  const asciiArt = `
███████╗███████╗ ██████╗████████╗██╗ ██████╗ ███╗   ██╗ █████╗ 
██╔════╝██╔════╝██╔════╝╚══██╔══╝██║██╔═══██╗████╗  ██║██╔══██╗
███████╗█████╗  ██║        ██║   ██║██║   ██║██╔██╗ ██║╚█████╔╝
╚════██║██╔══╝  ██║        ██║   ██║██║   ██║██║╚██╗██║██╔══██╗
███████║███████╗╚██████╗   ██║   ██║╚██████╔╝██║ ╚████║╚█████╔╝
╚══════╝╚══════╝ ╚═════╝   ╚═╝   ╚═╝ ╚═════╝ ╚═╝  ╚═══╝ ╚════╝ 
`;

  const textOnlyArt = `
┌─────────────────────────────────────┐
│           S E C T I O N 8           │
│        DDoS Testing Framework       │
└─────────────────────────────────────┘
`;

  // Function to get appropriate welcome message based on window size
  const getWelcomeMessage = () => {
    const currentWidth = isFullscreen ? window.innerWidth : windowSize.width;
    const currentHeight = isFullscreen ? window.innerHeight : windowSize.height;
    
    let artToUse;
    if (currentWidth >= 600 && currentHeight >= 300) {
      artToUse = asciiArt; // Full ASCII art for large windows
    } else if (currentWidth >= 400 && currentHeight >= 250) {
      artToUse = textOnlyArt; // Smaller ASCII art for medium windows
    } else {
      artToUse = textOnlyArt; // Simple text art for small windows
    }

    return [
      { text: artToUse, color: 'text-neon-green', delay: 0 },
      { text: '', color: '', delay: 500 },
      { text: '> Section8 DDoS Testing Framework v1.0.0', color: 'text-neon-blue', delay: 600 },
      { text: '> Type "help" for available commands', color: 'text-gray-400', delay: 700 },
      { text: '> Status: ' + (connected ? 'CONNECTED' : 'DISCONNECTED'), color: connected ? 'text-neon-green' : 'text-red-500', delay: 800 },
      { text: '', color: '', delay: 900 },
    ];
  };

  const commands = {
    help: {
      description: 'Show available commands',
      execute: () => {
        return [
          { text: 'Available Commands:', color: 'text-neon-green' },
          { text: '  help              - Show this help message', color: 'text-gray-300' },
          { text: '  clear             - Clear the terminal screen', color: 'text-gray-300' },
          { text: '  status            - Show system status', color: 'text-gray-300' },
          { text: '  attacks           - List active attacks', color: 'text-gray-300' },
          { text: '  attacks list      - List all attacks with details', color: 'text-gray-300' },
          { text: '  attacks stop <id> - Stop specific attack by ID', color: 'text-gray-300' },
          { text: '  attacks stop all  - Stop all active attacks', color: 'text-gray-300' },
          { text: '  stats             - Show system statistics', color: 'text-gray-300' },
          { text: '  analytics         - Show analytics summary', color: 'text-gray-300' },
          { text: '  whoami            - Show current user info', color: 'text-gray-300' },
          { text: '  exit              - Close terminal', color: 'text-gray-300' },
          { text: '', color: '' },
        ];
      }
    },
    clear: {
      description: 'Clear the terminal screen',
      execute: () => {
        setHistory([]);
        // Show welcome message again after clear
        setTimeout(() => {
          const welcomeMessage = getWelcomeMessage();
          setHistory(welcomeMessage);
        }, 100);
        return [];
      }
    },
    status: {
      description: 'Show system status',
      execute: () => {
        const activeAttacks = attacks.filter(a => a.status === 'running');
        return [
          { text: 'System Status:', color: 'text-neon-green' },
          { text: `  Server: ${connected ? 'ONLINE' : 'OFFLINE'}`, color: connected ? 'text-neon-green' : 'text-red-500' },
          { text: `  Active Attacks: ${activeAttacks.length}`, color: 'text-neon-blue' },
          { text: `  Total Attacks: ${attacks.length}`, color: 'text-gray-300' },
          { text: '', color: '' },
        ];
      }
    },
    attacks: {
      description: 'Attack management commands',
      execute: async (args) => {
        if (!args.length) {
          const activeAttacks = attacks.filter(a => a.status === 'running');
          if (activeAttacks.length === 0) {
            return [{ text: 'No active attacks', color: 'text-gray-400' }];
          }
          return activeAttacks.map(attack => ({
            text: `  ${attack.id.slice(0, 8)} - ${attack.type} -> ${attack.target} (${attack.status})`,
            color: 'text-neon-blue'
          }));
        }

        const subcommand = args[0];
        switch (subcommand) {
          case 'list':
            if (attacks.length === 0) {
              return [{ text: 'No attacks found', color: 'text-gray-400' }];
            }
            return attacks.map(attack => ({
              text: `  ${attack.id.slice(0, 8)} | ${attack.type.padEnd(12)} | ${attack.target.slice(0, 30).padEnd(32)} | ${attack.status.padEnd(10)} | ${new Date(attack.startTime).toLocaleTimeString()}`,
              color: attack.status === 'running' ? 'text-neon-green' : 'text-gray-400'
            }));

          case 'stop':
            if (args.length < 2) {
              return [{ text: 'Usage: attacks stop <id|all>', color: 'text-red-500' }];
            }
            
            if (args[1] === 'all') {
              try {
                await dosService.emergencyStop();
                return [{ text: 'All attacks stopped successfully', color: 'text-neon-green' }];
              } catch (error) {
                return [{ text: 'Failed to stop all attacks', color: 'text-red-500' }];
              }
            } else {
              const attackId = args[1];
              const attack = attacks.find(a => a.id.startsWith(attackId));
              if (!attack) {
                return [{ text: `Attack not found: ${attackId}`, color: 'text-red-500' }];
              }
              try {
                await dosService.stopAttack(attack.id);
                return [{ text: `Attack ${attackId} stopped successfully`, color: 'text-neon-green' }];
              } catch (error) {
                return [{ text: `Failed to stop attack ${attackId}`, color: 'text-red-500' }];
              }
            }

          default:
            return [{ text: `Unknown subcommand: ${subcommand}`, color: 'text-red-500' }];
        }
      }
    },
    stats: {
      description: 'Show system statistics',
      execute: async () => {
        try {
          const response = await dosService.getSystemStats();
          const stats = response.data;
          return [
            { text: 'System Statistics:', color: 'text-neon-green' },
            { text: `  Total Attacks: ${stats.totalAttacks}`, color: 'text-gray-300' },
            { text: `  Successful: ${stats.successfulAttacks}`, color: 'text-neon-green' },
            { text: `  Failed: ${stats.failedAttacks}`, color: 'text-red-500' },
            { text: `  Total Requests: ${stats.totalRequests}`, color: 'text-neon-blue' },
            { text: `  Total Bytes: ${formatBytes(stats.totalBytes)}`, color: 'text-yellow-500' },
            { text: `  Memory Used: ${formatBytes(stats.memoryUsage?.used || 0)}`, color: 'text-purple-400' },
            { text: '', color: '' },
          ];
        } catch (error) {
          return [{ text: 'Failed to fetch system statistics', color: 'text-red-500' }];
        }
      }
    },
    analytics: {
      description: 'Show analytics summary',
      execute: async () => {
        try {
          const response = await analyticsService.getSummary('24h');
          const summary = response.data?.summary || {};
          return [
            { text: 'Analytics Summary (24h):', color: 'text-neon-green' },
            { text: `  Total Attacks: ${summary.totalAttacks || 0}`, color: 'text-gray-300' },
            { text: `  Success Rate: ${summary.totalAttacks ? Math.round((summary.successfulAttacks || 0) / summary.totalAttacks * 100) : 0}%`, color: 'text-neon-blue' },
            { text: `  Average Duration: ${summary.averageDuration ? Math.round(summary.averageDuration / 1000) : 0}s`, color: 'text-yellow-500' },
            { text: `  Total Requests: ${summary.totalRequests || 0}`, color: 'text-purple-400' },
            { text: '', color: '' },
          ];
        } catch (error) {
          return [{ text: 'Failed to fetch analytics data', color: 'text-red-500' }];
        }
      }
    },
    whoami: {
      description: 'Show current user info',
      execute: () => {
        const user = JSON.parse(localStorage.getItem('section8_user') || '{}');
        return [
          { text: 'Current User:', color: 'text-neon-green' },
          { text: `  Username: ${user.username || 'unknown'}`, color: 'text-gray-300' },
          { text: `  Role: ${user.role || 'unknown'}`, color: 'text-neon-blue' },
          { text: `  ID: ${user.id || 'unknown'}`, color: 'text-gray-400' },
          { text: '', color: '' },
        ];
      }
    },
    exit: {
      description: 'Close terminal',
      execute: () => {
        onClose();
        return [{ text: 'Terminal closed', color: 'text-gray-400' }];
      }
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      // Initialize terminal with welcome message
      if (history.length === 0) {
        const welcomeMessage = getWelcomeMessage();
        let delay = 0;
        welcomeMessage.forEach((line, index) => {
          setTimeout(() => {
            setHistory(prev => [...prev, line]);
          }, delay + line.delay);
        });
      }
      
      // Focus input when terminal opens
      setTimeout(() => {
        inputRef.current?.focus();
      }, 1000);
    }
  }, [isOpen, isMinimized]);

  // Update welcome message when window size changes significantly
  useEffect(() => {
    if (history.length > 0 && isOpen) {
      // Check if we should update the ASCII art based on size change
      const currentWidth = isFullscreen ? window.innerWidth : windowSize.width;
      const currentHeight = isFullscreen ? window.innerHeight : windowSize.height;
      
      // Only update if there's a significant size change that would affect art choice
      const shouldUpdate = (
        (currentWidth >= 600 && history[0]?.text !== asciiArt) ||
        (currentWidth < 600 && currentWidth >= 400 && history[0]?.text !== textOnlyArt) ||
        (currentWidth < 400 && history[0]?.text !== textOnlyArt)
      );
      
      if (shouldUpdate) {
        // Clear and reinitialize with appropriate art
        setHistory([]);
        setTimeout(() => {
          const welcomeMessage = getWelcomeMessage();
          setHistory(welcomeMessage);
        }, 100);
      }
    }
  }, [windowSize, isFullscreen]);

  useEffect(() => {
    // Scroll to bottom when new messages are added
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [history]);

  // Mouse event handlers for dragging and resizing
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging && !isFullscreen) {
        const newX = e.clientX - dragStart.x;
        const newY = e.clientY - dragStart.y;
        setPosition({ 
          x: Math.max(0, Math.min(window.innerWidth - windowSize.width, newX)),
          y: Math.max(0, Math.min(window.innerHeight - windowSize.height, newY))
        });
      }
      
      if (isResizing && !isFullscreen) {
        const newWidth = Math.max(300, resizeStart.width + (e.clientX - resizeStart.x));
        const newHeight = Math.max(200, resizeStart.height + (e.clientY - resizeStart.y));
        setWindowSize({ width: newWidth, height: newHeight });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, dragStart, resizeStart, windowSize, isFullscreen]);

  const handleHeaderMouseDown = (e) => {
    if (!isFullscreen && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'svg') {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y
      });
    }
  };

  const handleResizeMouseDown = (e) => {
    if (!isFullscreen) {
      e.preventDefault();
      setIsResizing(true);
      setResizeStart({
        x: e.clientX,
        y: e.clientY,
        width: windowSize.width,
        height: windowSize.height
      });
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    if (!isFullscreen) {
      setIsMinimized(false);
    }
  };

  const resetWindow = () => {
    setWindowSize({ width: 500, height: 400 });
    setPosition({ x: 100, y: 100 });
    setIsFullscreen(false);
    setIsMinimized(false);
  };

  const handleCommand = async (command) => {
    const trimmedCommand = command.trim();
    if (!trimmedCommand) return;

    // Add command to history
    setHistory(prev => [...prev, { text: `section8@terminal:~$ ${trimmedCommand}`, color: 'text-neon-green' }]);
    setCommandHistory(prev => [...prev, trimmedCommand]);
    setHistoryIndex(-1);

    // Parse command
    const parts = trimmedCommand.split(' ').filter(part => part.length > 0);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    // Execute command
    if (commands[cmd]) {
      try {
        const result = await commands[cmd].execute(args);
        if (result && result.length > 0) {
          setHistory(prev => [...prev, ...result]);
        }
      } catch (error) {
        setHistory(prev => [...prev, { text: `Error: ${error.message}`, color: 'text-red-500' }]);
      }
    } else {
      setHistory(prev => [...prev, { text: `Command not found: ${cmd}. Type 'help' for available commands.`, color: 'text-red-500' }]);
    }

    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1);
          setInput('');
        } else {
          setHistoryIndex(newIndex);
          setInput(commandHistory[newIndex]);
        }
      }
    }
  };

  if (!isOpen) return null;

  const windowStyle = isFullscreen 
    ? { 
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh'
      }
    : {
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${windowSize.width}px`,
        height: isMinimized ? '40px' : `${windowSize.height}px`
      };

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      <div
        ref={windowRef}
        className={`bg-black border-2 border-neon-green/50 shadow-2xl transition-all duration-200 pointer-events-auto ${
          isFullscreen ? 'rounded-none' : 'rounded-lg'
        } ${isMinimized ? 'overflow-hidden' : ''}`}
        style={windowStyle}
      >
        {/* Terminal Header */}
        <div 
          className={`flex items-center justify-between px-4 py-2 bg-dark-200/80 border-b border-neon-green/30 cursor-move select-none ${
            isFullscreen ? 'rounded-none' : 'rounded-t-lg'
          }`}
          onMouseDown={handleHeaderMouseDown}
        >
          <div className="flex items-center space-x-2">
            <TerminalIcon className="w-4 h-4 text-neon-green" />
            <span className="text-sm font-mono text-neon-green">Section8 Terminal</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1 hover:bg-yellow-500/20 rounded transition-colors"
              title="Minimize"
            >
              <Minus className="w-4 h-4 text-gray-400 hover:text-yellow-500" />
            </button>
            <button
              onClick={toggleFullscreen}
              className="p-1 hover:bg-neon-green/20 rounded transition-colors"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? (
                <Minimize className="w-4 h-4 text-gray-400 hover:text-neon-green" />
              ) : (
                <Maximize2 className="w-4 h-4 text-gray-400 hover:text-neon-green" />
              )}
            </button>
            <button
              onClick={resetWindow}
              className="p-1 hover:bg-blue-500/20 rounded transition-colors"
              title="Reset Window"
            >
              <RotateCcw className="w-4 h-4 text-gray-400 hover:text-blue-500" />
            </button>
            <button
              onClick={onClose}
              className="p-1 hover:bg-red-500/20 rounded transition-colors"
              title="Close"
            >
              <X className="w-4 h-4 text-gray-400 hover:text-red-500" />
            </button>
          </div>
        </div>

        {/* Terminal Content */}
        {!isMinimized && (
          <>
            <div
              ref={terminalRef}
              className="flex-1 p-4 overflow-y-auto bg-black font-mono text-sm"
              style={{ 
                height: isFullscreen 
                  ? 'calc(100vh - 88px)' 
                  : `${windowSize.height - 88}px` 
              }}
            >
              {history.map((line, index) => (
                <div key={index} className={`${line.color} whitespace-pre-wrap`}>
                  {line.text}
                </div>
              ))}
            </div>

            {/* Terminal Input */}
            <div className={`flex items-center px-4 py-2 bg-black border-t border-neon-green/30 ${
              isFullscreen ? 'rounded-none' : 'rounded-b-lg'
            }`}>
              <span className="text-neon-green font-mono mr-2">section8@terminal:~$</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent text-white font-mono outline-none"
                autoComplete="off"
              />
            </div>
          </>
        )}

        {/* Resize Handle */}
        {!isFullscreen && !isMinimized && (
          <div
            className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
            onMouseDown={handleResizeMouseDown}
          >
            <div className="absolute bottom-1 right-1 w-2 h-2 border-r-2 border-b-2 border-neon-green/50"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Terminal;
