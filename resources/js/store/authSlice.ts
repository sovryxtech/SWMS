/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getPortalForRole,
  getRedirectPath,
  type PortalType,
} from "@/mocks/mockAuth";
import type { RegisterInput } from "@/mocks/mockAuth";
import type { User } from "@/types";
import api from "@/services/api";
import { endpoints } from "@/services/endpoints";

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

const storedUser = JSON.parse(
  sessionStorage.getItem("user") || localStorage.getItem("user") || "null",
);
const storedToken =
  sessionStorage.getItem("token") || localStorage.getItem("token") || null;

const initialState: AuthState = {
  user: storedUser,
  token: storedToken,
  loading: false,
  error: null,
};

export const login = createAsyncThunk(
  "auth/login",
  async (
    credentials: {
      email: string;
      password: string;
      portal?: PortalType;
      remember?: boolean;
    },
    { rejectWithValue },
  ) => {
    try {
      const res = await api.post(endpoints.auth.login, {
        email: credentials.email,
        password: credentials.password,
      });
      if (!res.data || res.data.success === false) {
        return rejectWithValue(res.data?.message || "Login failed");
      }

      const { user, token } = res.data.data;
      const userPortal = getPortalForRole(user.role);

      if (credentials.portal && userPortal !== credentials.portal) {
        return rejectWithValue(
          `This account is for the ${userPortal === "citizen" ? "consumer" : userPortal?.replace("_", " ")} portal. Use the correct login page.`,
        );
      }

      // Persist token/user depending on remember flag
      if (credentials.remember) {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
      } else {
        sessionStorage.setItem("token", token);
        sessionStorage.setItem("user", JSON.stringify(user));
      }

      return { user, token };
    } catch (err) {
      const e = err as any;
      const msg = e?.response?.data?.message || e?.message || "Login failed";
      return rejectWithValue(msg);
    }
  },
);

export const register = createAsyncThunk(
  "auth/register",
  async (userData: RegisterInput, { rejectWithValue }) => {
    try {
      const res = await api.post(endpoints.auth.register, userData);
      if (!res.data || res.data.success === false) {
        return rejectWithValue(res.data?.message || "Registration failed");
      }
      const { user, token } = res.data.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      return { user, token };
    } catch (err) {
      const e = err as any;
      const msg =
        e?.response?.data?.message || e?.message || "Registration failed";
      return rejectWithValue(msg);
    }
  },
);

export const fetchProfile = createAsyncThunk(
  "auth/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get(endpoints.auth.profile);
      if (!res.data || res.data.success === false) {
        return rejectWithValue(res.data?.message || "Failed to fetch profile");
      }
      return res.data.data;
    } catch (err) {
      const e = err as any;
      const msg =
        e?.response?.data?.message || e?.message || "Failed to fetch profile";
      return rejectWithValue(msg);
    }
  },
);

export const logout = createAsyncThunk("auth/logout", async () => {
  try {
    await api.post(endpoints.auth.logout);
  } catch {
    // ignore API errors — still clear local session
  }
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
  localStorage.removeItem("token");
  localStorage.removeItem("user");
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      const raw = sessionStorage.getItem("user") || localStorage.getItem("user");
      if (raw) {
        const storage = sessionStorage.getItem("user") ? sessionStorage : localStorage;
        storage.setItem("user", JSON.stringify(action.payload));
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(fetchProfile.rejected, () => {
        // on failure we don't break the app — user will authenticate again
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
      });
  },
});

export { getRedirectPath };
export const { clearError, setUser } = authSlice.actions;
export default authSlice.reducer;
