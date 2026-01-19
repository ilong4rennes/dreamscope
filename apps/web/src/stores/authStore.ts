import { create } from 'zustand';

interface AuthState {
  token: string | null;
  setToken: (token: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('dreamscope_access_token'),
  setToken: (token) => {
    if (token) {
      localStorage.setItem('dreamscope_access_token', token);
    } else {
      localStorage.removeItem('dreamscope_access_token');
    }
    set({ token });
  },
  logout: () => {
    localStorage.removeItem('dreamscope_access_token');
    set({ token: null });
  },
}));
