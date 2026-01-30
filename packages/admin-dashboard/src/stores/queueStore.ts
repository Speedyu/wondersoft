import { create } from 'zustand';
import { useAuthStore } from './authStore';

export interface QueueEntry {
  id: string;
  userId: string;
  userName: string;
  email: string;
  requestedAt: string;
  priority: number;
  estimatedWaitTime: number;
  status: 'waiting' | 'assigned' | 'cancelled';
  assignedWorkstationId?: string;
}

interface QueueState {
  entries: QueueEntry[];
  loading: boolean;
  error: string | null;
  fetchQueue: () => Promise<void>;
  updateQueue: (entries: QueueEntry[]) => void;
  reorderQueue: (entryId: string, newPosition: number) => Promise<void>;
  assignToWorkstation: (entryId: string, workstationId: string) => Promise<void>;
  removeFromQueue: (entryId: string) => Promise<void>;
}

export const useQueueStore = create<QueueState>((set, get) => ({
  entries: [],
  loading: false,
  error: null,

  fetchQueue: async () => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch('/api/queue', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch queue');
      }

      const data = await response.json();
      set({ entries: data, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  updateQueue: (entries: QueueEntry[]) => {
    set({ entries });
  },

  reorderQueue: async (entryId: string, newPosition: number) => {
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch(`/api/queue/${entryId}/reorder`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ position: newPosition }),
      });

      if (!response.ok) {
        throw new Error('Failed to reorder queue');
      }

      await get().fetchQueue();
    } catch (error) {
      throw error;
    }
  },

  assignToWorkstation: async (entryId: string, workstationId: string) => {
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch(`/api/queue/${entryId}/assign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ workstationId }),
      });

      if (!response.ok) {
        throw new Error('Failed to assign to workstation');
      }

      await get().fetchQueue();
    } catch (error) {
      throw error;
    }
  },

  removeFromQueue: async (entryId: string) => {
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch(`/api/queue/${entryId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to remove from queue');
      }

      await get().fetchQueue();
    } catch (error) {
      throw error;
    }
  },
}));
