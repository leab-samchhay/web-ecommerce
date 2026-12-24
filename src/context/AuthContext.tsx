import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchUserProfile,
  loginUser,
  logoutUser,
} from "../store/slices/userSlice";
import { clearWishlist, fetchMyWishlist } from "../store/slices/wishlistSlice";
import type { AuthUser, LoginRequestModel } from "../model/Auth/LoginModel";

interface AuthContextType {
  user: AuthUser | null;
  roles: string[];
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  login: (credentials: LoginRequestModel) => Promise<string[]>;
  logout: () => Promise<void>;
  hasRole: (allowedRoles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const dispatch = useAppDispatch();
  const { user, roles, token, loading, error } = useAppSelector((state) => state.user);

  // ផ្ទៀងផ្ទាត់ Token & Sync Roles ពី Backend ពេលបើក App ឬ Refresh Page
  useEffect(() => {
    if (token) {
      dispatch(fetchUserProfile());
      dispatch(fetchMyWishlist());
    } else {
      dispatch(clearWishlist());
    }
  }, [dispatch, token]);

  const login = useCallback(
    async (credentials: LoginRequestModel): Promise<string[]> => {
      const result = await dispatch(loginUser(credentials)).unwrap();
      return result.roles;
    },
    [dispatch]
  );

  const logout = useCallback(async () => {
    await dispatch(logoutUser());
  }, [dispatch]);

  const hasRole = useCallback(
    (allowedRoles: string[]) => roles.some((role) => allowedRoles.includes(role)),
    [roles]
  );

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      roles,
      token,
      isAuthenticated: Boolean(token),
      loading,
      error,
      login,
      logout,
      hasRole,
    }),
    [user, roles, token, loading, error, login, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};