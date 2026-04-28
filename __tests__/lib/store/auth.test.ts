import { useAuthStore } from '@/store/auth';

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, loading: true });
  });

  it('starts with no user and loading true', () => {
    const { user, loading } = useAuthStore.getState();
    expect(user).toBeNull();
    expect(loading).toBe(true);
  });

  it('setUser updates the user', () => {
    const fakeUser = { id: 'user-123', email: 'test@example.com' } as any;
    useAuthStore.getState().setUser(fakeUser);
    expect(useAuthStore.getState().user).toEqual(fakeUser);
  });

  it('setUser can clear the user', () => {
    useAuthStore.setState({ user: { id: 'user-123' } as any });
    useAuthStore.getState().setUser(null);
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('setLoading updates loading state', () => {
    useAuthStore.getState().setLoading(false);
    expect(useAuthStore.getState().loading).toBe(false);
  });
});
