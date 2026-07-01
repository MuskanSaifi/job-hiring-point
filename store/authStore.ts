import { create } from "zustand";
import type { UserRole, SubscriptionPlan } from "@/types";

export type AuthUser = {
  id: string;
  email: string;
  phone?: string | null;
  name: string;
  role: UserRole;
  subscriptionPlan?: SubscriptionPlan;
  subscriptionExpiresAt?: string | null;
};

type AuthState = {
  user: AuthUser | null;
  loading: boolean;
  setUser: (user: AuthUser | null) => void;
  setLoading: (v: boolean) => void;
  logoutLocal: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
  logoutLocal: () => set({ user: null, loading: false }),
}));
