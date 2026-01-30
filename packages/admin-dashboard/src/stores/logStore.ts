import { create } from 'zustand';
import { useAuthStore } from './authStore';

export interface LogEntry {
  id: string;
  timestamp: string;
  workstationId: string;
  workstationName: string;
  userId?: string;
  userName?: string;
  action: string;
  details: string;
  level: 'info' | 'warning' | 'error';
}

export interface Screenshot {
  id: string;
  workstationId: string;
  workstationName: string;
  timestamp: string;
  url: string;
  thumbnailUrl: string;
  userId?: string;
  userName?: string;
}

interface LogState {
  logs: LogEntry[];
  screenshots: Screenshot[];
  loading: boolean;
  error: string | null;
  fetchLogs: (filters?: { workstationId?: string; level?: string; limit?: number }) => Promise<void>;
  fetchScreenshots: (filters?: { workstationId?: string; limit?: number }) => Promise<void>;
  addLog: (log: LogEntry) => void;
  addScreenshot: (screenshot: Screenshot) => void;
  downloadScreenshot: (screenshotId: string) => Promise<void>;
}

export const useLogStore = create<LogState>((set, get) => ({
  logs: [],
  screenshots: [],
  loading: false,
  error: null,

  fetchLogs: async (filters = {}) => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const params = new URLSearchParams();
      
      if (filters.workstationId) params.append('workstationId', filters.workstationId);
      if (filters.level) params.append('level', filters.level);
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await fetch(`/api/logs?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch logs');
      }

      const data = await response.json();
      set({ logs: data, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchScreenshots: async (filters = {}) => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const params = new URLSearchParams();
      
      if (filters.workstationId) params.append('workstationId', filters.workstationId);
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await fetch(`/api/screenshots?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch screenshots');
      }

      const data = await response.json();
      set({ screenshots: data, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  addLog: (log: LogEntry) => {
    set((state) => ({
      logs: [log, ...state.logs].slice(0, 100),
    }));
  },

  addScreenshot: (screenshot: Screenshot) => {
    set((state) => ({
      screenshots: [screenshot, ...state.screenshots],
    }));
  },

  downloadScreenshot: async (screenshotId: string) => {
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch(`/api/screenshots/${screenshotId}/download`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to download screenshot');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `screenshot-${screenshotId}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      throw error;
    }
  },
}));
