import { useEffect, useRef, useState, useCallback } from 'react';

export const useWebSocket = (url = 'ws://localhost:5000') => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const [error, setError] = useState(null);
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = useCallback(() => {
    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setError(null);
        reconnectAttempts.current = 0;
        console.log('WebSocket connected');
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setLastMessage(event.data);
          
          // Handle different message types
          switch (data.type) {
            case 'terraform_operation':
              console.log('Terraform operation update:', data);
              break;
            case 'security_scan':
              console.log('Security scan update:', data);
              break;
            case 'cost_analysis':
              console.log('Cost analysis update:', data);
              break;
            case 'github_webhook':
              console.log('GitHub webhook received:', data);
              break;
            case 'pr_status_update':
              console.log('PR status update:', data);
              break;
            case 'deployment_progress':
              console.log('Deployment progress:', data);
              break;
            case 'approval_update':
              console.log('Approval update:', data);
              break;
            case 'rollback_update':
              console.log('Rollback update:', data);
              break;
            default:
              console.log('WebSocket message:', data);
          }
        } catch (parseError) {
          console.error('Error parsing WebSocket message:', parseError);
        }
      };

      ws.onclose = (event) => {
        setIsConnected(false);
        console.log('WebSocket disconnected:', event.code, event.reason);
        
        // Attempt to reconnect if not a normal closure
        if (event.code !== 1000 && reconnectAttempts.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttempts.current++;
            console.log(`Attempting to reconnect (${reconnectAttempts.current}/${maxReconnectAttempts})...`);
            connect();
          }, delay);
        }
      };

      ws.onerror = (error) => {
        setError(error);
        console.error('WebSocket error:', error);
      };

    } catch (error) {
      setError(error);
      console.error('Error creating WebSocket:', error);
    }
  }, [url]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnected');
      wsRef.current = null;
    }
    
    setIsConnected(false);
  }, []);

  const sendMessage = useCallback((message) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      try {
        const messageStr = typeof message === 'string' ? message : JSON.stringify(message);
        wsRef.current.send(messageStr);
        return true;
      } catch (error) {
        console.error('Error sending WebSocket message:', error);
        return false;
      }
    } else {
      console.warn('WebSocket is not connected');
      return false;
    }
  }, []);

  const subscribe = useCallback((channel) => {
    sendMessage({
      type: 'subscribe',
      channel: channel
    });
  }, [sendMessage]);

  const unsubscribe = useCallback((channel) => {
    sendMessage({
      type: 'unsubscribe',
      channel: channel
    });
  }, [sendMessage]);

  // Auto-connect on mount
  useEffect(() => {
    connect();
    
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    isConnected,
    lastMessage,
    error,
    sendMessage,
    subscribe,
    unsubscribe,
    connect,
    disconnect
  };
};
