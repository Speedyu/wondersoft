import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useToastStore } from '../../stores/toastStore';

describe('ToastStore', () => {
  beforeEach(() => {
    useToastStore.setState({ toasts: [] });
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should initialize with empty toasts', () => {
    const state = useToastStore.getState();
    expect(state.toasts).toEqual([]);
  });

  it('should add a toast', () => {
    useToastStore.getState().addToast({
      message: 'Test message',
      type: 'success',
    });

    const state = useToastStore.getState();
    expect(state.toasts).toHaveLength(1);
    expect(state.toasts[0].message).toBe('Test message');
    expect(state.toasts[0].type).toBe('success');
    expect(state.toasts[0].id).toBeDefined();
  });

  it('should remove a toast', () => {
    useToastStore.getState().addToast({
      message: 'Test message',
      type: 'success',
    });

    const state = useToastStore.getState();
    const toastId = state.toasts[0].id;

    useToastStore.getState().removeToast(toastId);

    const newState = useToastStore.getState();
    expect(newState.toasts).toHaveLength(0);
  });

  it('should auto-remove toast after duration', () => {
    useToastStore.getState().addToast({
      message: 'Test message',
      type: 'success',
      duration: 3000,
    });

    expect(useToastStore.getState().toasts).toHaveLength(1);

    vi.advanceTimersByTime(3000);

    expect(useToastStore.getState().toasts).toHaveLength(0);
  });

  it('should use default duration if not provided', () => {
    useToastStore.getState().addToast({
      message: 'Test message',
      type: 'info',
    });

    expect(useToastStore.getState().toasts).toHaveLength(1);

    vi.advanceTimersByTime(5000);

    expect(useToastStore.getState().toasts).toHaveLength(0);
  });
});
