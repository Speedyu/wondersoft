import { create } from 'zustand';

type WebSocketMessage =
  | { type: 'workstation_update'; data: any }
  | { type: 'queue_update'; data: any }
  | { type: 'session_update'; data: any }
  | { type: 'screenshot_received'; data: any }
  | { type: 'log_entry'; data: any };

interface WebSocketState {
  socket: WebSocket | null;
  isConnected: boolean;
  reconnectAttempts: number;
  maxReconnectAttempts: number;
  connect: (token: string) => void;
  disconnect: () => void;
  send: (message: any) => void;
  onMessage: (callback: (message: WebSocketMessage) => void) => void;
  messageCallbacks: ((message: WebSocketMessage) => void)[];
}

export const useWebSocketStore = create<WebSocketState>((set, get) => ({
  socket: null,
  isConnected: false,
  reconnectAttempts: 0,
  maxReconnectAttempts: 5,
  messageCallbacks: [],

  connect: (token: string) => {
    const { socket, isConnected } = get();
    
    if (socket && isConnected) {
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.hostname;
    const port = import.meta.env.VITE_WS_PORT || '8000';
    const wsUrl = `${protocol}//${host}:${port}/ws?token=${token}`;

    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('WebSocket connected');
      set({ isConnected: true, reconnectAttempts: 0 });
    };

    ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        const callbacks = get().messageCallbacks;
        callbacks.forEach((callback) => callback(message));
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      set({ isConnected: false, socket: null });

      const { reconnectAttempts, maxReconnectAttempts } = get();
      if (reconnectAttempts < maxReconnectAttempts) {
        setTimeout(() => {
          set({ reconnectAttempts: reconnectAttempts + 1 });
          get().connect(token);
        }, Math.min(1000 * Math.pow(2, reconnectAttempts), 30000));
      }
    };

    set({ socket: ws });
  },

  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.close();
      set({ socket: null, isConnected: false, reconnectAttempts: 0 });
    }
  },

  send: (message: any) => {
    const { socket, isConnected } = get();
    if (socket && isConnected) {
      socket.send(JSON.stringify(message));
    }
  },

  onMessage: (callback: (message: WebSocketMessage) => void) => {
    set((state) => ({
      messageCallbacks: [...state.messageCallbacks, callback],
    }));
  },
}));
