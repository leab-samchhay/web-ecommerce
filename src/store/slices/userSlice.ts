import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { AuthUserService } from "../../services/auth/AuthUserService";
import type { AuthUser, LoginRequestModel } from "../../model/Auth/LoginModel";

const TOKEN_KEY = "authToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_KEY = "authUser";
const ROLES_KEY = "authRoles";

const readStoredJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const clearStorage = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(ROLES_KEY);
};

const extractErrorMessage = (err: unknown, fallback: string): string => {
  if (axios.isAxiosError<{ message?: string }>(err)) {
    return err.response?.data?.message || fallback;
  }
  return fallback;
};

export interface UserState {
  user: AuthUser | null;
  roles: string[];
  token: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  user: readStoredJson<AuthUser | null>(USER_KEY, null),
  roles: readStoredJson<string[]>(ROLES_KEY, []),
  token: localStorage.getItem(TOKEN_KEY),
  loading: false,
  error: null,
};

// 1. Login Thunk
export const loginUser = createAsyncThunk<
  { user: AuthUser; token: string; refreshToken: string; roles: string[] },
  LoginRequestModel,
  { rejectValue: string }
>("user/login", async (credentials, { rejectWithValue }) => {
  try {
    const res = await AuthUserService.login(credentials);
    const { token, refreshToken, user, roles } = res.data.data;

    const roleNames = (roles ?? []).map((r) => r.name);
    if (user?.isSuperUser && !roleNames.includes("SuperAdmin")) {
      roleNames.push("SuperAdmin");
    }

    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(ROLES_KEY, JSON.stringify(roleNames));

    return { user, token, refreshToken, roles: roleNames };
  } catch (err) {
    return rejectWithValue(extractErrorMessage(err, "Login failed"));
  }
});

// 2. Sync Profile / Roles Thunk (ហៅពេល Refresh Page)
export const fetchUserProfile = createAsyncThunk<
  { roles: string[] },
  void,
  { rejectValue: string }
>("user/fetchProfile", async (_, { rejectWithValue }) => {
  try {
    const res = await AuthUserService.getProfile();
    const roles = res.data.data.roles ?? [];
    localStorage.setItem(ROLES_KEY, JSON.stringify(roles));
    return { roles };
  } catch (err) {
    clearStorage();
    return rejectWithValue(extractErrorMessage(err, "Session expired"));
  }
});

// 3. Logout Thunk
export const logoutUser = createAsyncThunk("user/logout", async () => {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  try {
    if (refreshToken) {
      await AuthUserService.logout(refreshToken);
    }
  } finally {
    clearStorage();
  }
});

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    clearUserError: (state) => {
      state.error = null;
    },
    forceLogout: (state) => {
      clearStorage();
      state.user = null;
      state.roles = [];
      state.token = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.roles = action.payload.roles;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Login failed";
      })
      // Fetch Profile
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.roles = action.payload.roles;
      })
      .addCase(fetchUserProfile.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.roles = [];
      })
      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.roles = [];
        state.token = null;
        state.error = null;
      });
  },
});

export const { clearUserError, forceLogout } = userSlice.actions;
export default userSlice.reducer;