import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [attacks, setAttacks] = useState([]);

  useEffect(() => {
    const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:3001', {
      transports: ['websocket']
    });

    newSocket.on('connect', () => {
      setConnected(true);
      console.log('Connected to Section8 backend');
      
      // Fetch initial attacks when connected
      fetchInitialAttacks();
    });

    const fetchInitialAttacks = async () => {
      try {
        const { dosService } = await import('../services/authService');
        const response = await dosService.getActiveAttacks();
        if (response.data && Array.isArray(response.data)) {
          setAttacks(response.data);
        }
      } catch (error) {
        console.error('Error fetching initial attacks:', error);
      }
    };

    newSocket.on('disconnect', () => {
      setConnected(false);
      console.log('Disconnected from Section8 backend');
    });

    newSocket.on('connection', (data) => {
      console.log('Connection message:', data.message);
    });

    newSocket.on('broadcast', (data) => {
      console.log('Broadcast received:', data);
      
      switch(data.type) {
        case 'attack-started':
          setAttacks(prev => [...prev, data.attack]);
          toast.success(`Attack ${data.attack.type} started`, {
            icon: '🚀',
            style: {
              background: '#000',
              color: '#00ff41',
              border: '1px solid #00ff41'
            }
          });
          break;
          
        case 'attack-stopped':
          setAttacks(prev => prev.map(attack => 
            attack.id === data.attackId 
              ? { ...attack, status: 'stopped', endTime: new Date().toISOString() }
              : attack
          ));
          toast.info(`Attack ${data.attackId} stopped`, {
            icon: '⏹️',
            style: {
              background: '#000',
              color: '#ff8000',
              border: '1px solid #ff8000'
            }
          });
          break;
          
        case 'attack-update':
          setAttacks(prev => prev.map(attack => 
            attack.id === data.attackId 
              ? { ...attack, ...data.stats }
              : attack
          ));
          break;
          
        case 'emergency-stop':
          setAttacks([]);
          toast.error(data.message, {
            icon: '🚨',
            duration: 5000,
            style: {
              background: '#000',
              color: '#ff0080',
              border: '1px solid #ff0080'
            }
          });
          break;
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const value = {
    socket,
    connected,
    attacks,
    setAttacks
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
