import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useWorkstationStore } from '../../stores/workstationStore';
import { useAuthStore } from '../../stores/authStore';

describe('WorkstationStore', () => {
  beforeEach(() => {
    useWorkstationStore.setState({
      workstations: [],
      loading: false,
      error: null,
    });
    useAuthStore.setState({
      token: 'test-token',
      user: null,
      isAuthenticated: true,
    });
    vi.clearAllMocks();
  });

  it('should initialize with default state', () => {
    const state = useWorkstationStore.getState();
    expect(state.workstations).toEqual([]);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should fetch workstations successfully', async () => {
    const mockWorkstations = [
      {
        id: '1',
        name: 'Workstation 1',
        status: 'online',
        specs: {
          cpu: 'Intel i9',
          gpu: 'RTX 4090',
          ram: '64GB',
          storage: '2TB SSD',
        },
        lastHeartbeat: new Date().toISOString(),
      },
    ];

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockWorkstations,
    } as Response);

    await useWorkstationStore.getState().fetchWorkstations();

    const state = useWorkstationStore.getState();
    expect(state.workstations).toEqual(mockWorkstations);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should handle fetch error', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
    } as Response);

    await useWorkstationStore.getState().fetchWorkstations();

    const state = useWorkstationStore.getState();
    expect(state.workstations).toEqual([]);
    expect(state.loading).toBe(false);
    expect(state.error).toBe('Failed to fetch workstations');
  });

  it('should update workstation', () => {
    useWorkstationStore.setState({
      workstations: [
        {
          id: '1',
          name: 'Workstation 1',
          status: 'online',
          specs: {
            cpu: 'Intel i9',
            gpu: 'RTX 4090',
            ram: '64GB',
            storage: '2TB SSD',
          },
          lastHeartbeat: new Date().toISOString(),
        },
      ],
    });

    useWorkstationStore.getState().updateWorkstation('1', { status: 'busy' });

    const state = useWorkstationStore.getState();
    expect(state.workstations[0].status).toBe('busy');
  });

  it('should start session', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as Response);

    await useWorkstationStore.getState().startSession('1', 'user-1', 'hourly');

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/workstations/1/session/start',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
      })
    );
  });

  it('should stop session', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    } as Response);

    await useWorkstationStore.getState().stopSession('1');

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/workstations/1/session/stop',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
      })
    );
  });
});
