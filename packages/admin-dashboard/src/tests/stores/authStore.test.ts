import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useAuthStore } from '../../stores/authStore';

describe('AuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({
      token: null,
      user: null,
      isAuthenticated: false,
    });
    vi.clearAllMocks();
  });

  it('should initialize with default state', () => {
    const state = useAuthStore.getState();
    expect(state.token).toBeNull();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('should login successfully', async () => {
    const mockResponse = {
      token: 'test-token',
      user: {
        id: '1',
        email: 'admin@example.com',
        role: 'admin',
      },
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    } as Response);

    await useAuthStore.getState().login('admin@example.com', 'password');

    const state = useAuthStore.getState();
    expect(state.token).toBe('test-token');
    expect(state.user).toEqual(mockResponse.user);
    expect(state.isAuthenticated).toBe(true);
  });

  it('should handle login failure', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Invalid credentials' }),
    } as Response);

    await expect(
      useAuthStore.getState().login('admin@example.com', 'wrong-password')
    ).rejects.toThrow();

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
  });

  it('should logout successfully', () => {
    useAuthStore.setState({
      token: 'test-token',
      user: { id: '1', email: 'admin@example.com', role: 'admin' },
      isAuthenticated: true,
    });

    useAuthStore.getState().logout();

    const state = useAuthStore.getState();
    expect(state.token).toBeNull();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('should set token and user', () => {
    const user = { id: '1', email: 'admin@example.com', role: 'admin' };
    useAuthStore.getState().setToken('new-token', user);

    const state = useAuthStore.getState();
    expect(state.token).toBe('new-token');
    expect(state.user).toEqual(user);
    expect(state.isAuthenticated).toBe(true);
  });
});
