import { create } from 'zustand';
import { useAuthStore } from './authStore';

export interface Workstation {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'busy' | 'maintenance';
  currentSession?: {
    userId: string;
    userName: string;
    startTime: string;
    pricingMode: 'hourly' | 'daily' | 'monthly';
  };
  specs: {
    cpu: string;
    gpu: string;
    ram: string;
    storage: string;
  };
  lastHeartbeat: string;
}

interface WorkstationState {
  workstations: Workstation[];
  loading: boolean;
  error: string | null;
  fetchWorkstations: () => Promise<void>;
  updateWorkstation: (id: string, updates: Partial<Workstation>) => void;
  startSession: (workstationId: string, userId: string, pricingMode: string) => Promise<void>;
  stopSession: (workstationId: string) => Promise<void>;
  changePricingMode: (workstationId: string, mode: string) => Promise<void>;
  remoteAction: (workstationId: string, action: 'shutdown' | 'reboot' | 'screenshot') => Promise<void>;
}

export const useWorkstationStore = create<WorkstationState>((set, get) => ({
  workstations: [],
  loading: false,
  error: null,

  fetchWorkstations: async () => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch('/api/workstations', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch workstations');
      }

      const data = await response.json();
      set({ workstations: data, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  updateWorkstation: (id: string, updates: Partial<Workstation>) => {
    set((state) => ({
      workstations: state.workstations.map((ws) =>
        ws.id === id ? { ...ws, ...updates } : ws
      ),
    }));
  },

  startSession: async (workstationId: string, userId: string, pricingMode: string) => {
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch(`/api/workstations/${workstationId}/session/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId, pricingMode }),
      });

      if (!response.ok) {
        throw new Error('Failed to start session');
      }

      await get().fetchWorkstations();
    } catch (error) {
      throw error;
    }
  },

  stopSession: async (workstationId: string) => {
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch(`/api/workstations/${workstationId}/session/stop`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to stop session');
      }

      await get().fetchWorkstations();
    } catch (error) {
      throw error;
    }
  },

  changePricingMode: async (workstationId: string, mode: string) => {
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch(`/api/workstations/${workstationId}/pricing`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ pricingMode: mode }),
      });

      if (!response.ok) {
        throw new Error('Failed to change pricing mode');
      }

      await get().fetchWorkstations();
    } catch (error) {
      throw error;
    }
  },

  remoteAction: async (workstationId: string, action: 'shutdown' | 'reboot' | 'screenshot') => {
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch(`/api/workstations/${workstationId}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action }),
      });

      if (!response.ok) {
        throw new Error(`Failed to execute ${action}`);
      }
    } catch (error) {
      throw error;
    }
  },
}));
