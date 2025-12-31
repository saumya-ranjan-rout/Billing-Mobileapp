import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Tenant, AuthState } from '../../types';

// ✅ Helper to safely access AsyncStorage
const getStoredItem = async (key: string): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(key);
  } catch (error) {
    console.error(`Error accessing AsyncStorage for key ${key}:`, error);
    return null;
  }
};

// ✅ Try to get stored auth data from AsyncStorage
const getStoredAuthState = async (): Promise<Partial<AuthState>> => {
  try {
    const token = await getStoredItem('authToken');
    const userStr = await getStoredItem('user');
    const tenantStr = await getStoredItem('currentTenant');
    return {
      token: token || null,
      user: userStr ? JSON.parse(userStr) : null,
      currentTenant: tenantStr ? JSON.parse(tenantStr) : null,
    };
  } catch (error) {
    console.error('Failed to parse stored auth state:', error);
    return {
      token: null,
      user: null,
      currentTenant: null,
    };
  }
};

// ✅ Async thunk to refresh access token
export const refreshToken = createAsyncThunk(
  'auth/refreshToken',
  async (_, { rejectWithValue }) => {
    try {
      const refresh = await AsyncStorage.getItem('refreshToken');
      if (!refresh) throw new Error('No refresh token found');

      const response = await axios.post(`${process.env.API_URL}/auth/refresh-token`, {
        refreshToken: refresh,
      });

      const newToken = response.data?.accessToken;
      if (newToken) {
        await AsyncStorage.setItem('authToken', newToken);
        return newToken;
      } else {
        throw new Error('Invalid refresh token response');
      }
    } catch (error: any) {
      console.error('Token refresh failed:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to refresh token');
    }
  }
);

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  error: null,
  currentTenant: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<{ user: User; token: string; refreshToken?: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.error = null;

      try {
        AsyncStorage.setItem('user', JSON.stringify(action.payload.user));
        AsyncStorage.setItem('authToken', action.payload.token);
        if (action.payload.refreshToken) {
          AsyncStorage.setItem('refreshToken', action.payload.refreshToken);
        }
      } catch (error) {
        console.error('Error storing auth data:', error);
      }
    },

    setCurrentTenant: (state, action: PayloadAction<Tenant>) => {
      state.currentTenant = action.payload;
      try {
        AsyncStorage.setItem('currentTenant', JSON.stringify(action.payload));
      } catch (error) {
        console.error('Error storing tenant data:', error);
      }
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    logout: (state) => {
      state.user = null;
      state.token = null;
      state.currentTenant = null;
      state.error = null;
      state.isLoading = false;

      try {
        AsyncStorage.removeItem('authToken');
        AsyncStorage.removeItem('refreshToken');
        AsyncStorage.removeItem('user');
        AsyncStorage.removeItem('currentTenant');
      } catch (error) {
        console.error('Error clearing auth data:', error);
      }
    },
  },

  extraReducers: (builder) => {
    builder.addCase(refreshToken.fulfilled, (state, action) => {
      state.token = action.payload;
    });
  },
});

export const { setCredentials, setCurrentTenant, setLoading, setError, logout } = authSlice.actions;
export default authSlice.reducer;

// ✅ Selectors
export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user;
export const selectCurrentToken = (state: { auth: AuthState }) => state.auth.token;
export const selectCurrentTenant = (state: { auth: AuthState }) => state.auth.currentTenant;
export const selectAuthLoading = (state: { auth: AuthState }) => state.auth.isLoading;
export const selectAuthError = (state: { auth: AuthState }) => state.auth.error;



// import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
// import axios from "axios";
// import { storage } from "../../utils/storage";
// import { AuthState, User, Tenant } from "../../types";

// // INITIAL STATE
// const initialState: AuthState = {
//   user: null,
//   token: null,
//   currentTenant: null,
//   isLoading: false,
//   error: null,
// };

// // LOAD STORED AUTH
// export const loadAuthFromStorage = createAsyncThunk(
//   "auth/loadFromStorage",
//   async () => {
//     const token = await storage.get("authToken");
//     const user = await storage.get("user");
//     const tenant = await storage.get("currentTenant");

//     return {
//       token,
//       user: user ? JSON.parse(user) : null,
//       tenant: tenant ? JSON.parse(tenant) : null,
//     };
//   }
// );

// // REFRESH TOKEN
// export const refreshToken = createAsyncThunk(
//   "auth/refreshToken",
//   async (_, { rejectWithValue }) => {
//     try {
//       const refresh = await storage.get("refreshToken");
//       if (!refresh) throw new Error("No refresh token");

//       const res = await axios.post(
//         "http://192.168.29.17:3001/auth/refresh-token",
//         { refreshToken: refresh }
//       );

//       const newToken = res.data.accessToken;
//       await storage.set("authToken", newToken);

//       return newToken;
//     } catch (err: any) {
//       return rejectWithValue("Token refresh failed");
//     }
//   }
// );

// const authSlice = createSlice({
//   name: "auth",
//   initialState,
//   reducers: {
//     setCredentials: (
//       state,
//       action: PayloadAction<{ user: User; token: string; refreshToken?: string }>
//     ) => {
//       state.user = action.payload.user;
//       state.token = action.payload.token;
//       state.error = null;

//       storage.set("user", JSON.stringify(action.payload.user));
//       storage.set("authToken", action.payload.token);

//       if (action.payload.refreshToken) {
//         storage.set("refreshToken", action.payload.refreshToken);
//       }
//     },

//     setCurrentTenant: (state, action: PayloadAction<Tenant>) => {
//       state.currentTenant = action.payload;
//       storage.set("currentTenant", JSON.stringify(action.payload));
//     },

//     logout: (state) => {
//       state.user = null;
//       state.token = null;
//       state.currentTenant = null;
//       state.error = null;
//       state.isLoading = false;

//       storage.remove("authToken");
//       storage.remove("refreshToken");
//       storage.remove("user");
//       storage.remove("currentTenant");
//     },
//   },

//   extraReducers: (builder) => {
//     builder
//       .addCase(loadAuthFromStorage.fulfilled, (state, action) => {
//         state.token = action.payload.token;
//         state.user = action.payload.user;
//         state.currentTenant = action.payload.tenant;
//       })
//       .addCase(refreshToken.fulfilled, (state, action) => {
//         state.token = action.payload;
//       });
//   },
// });

// export const {
//   setCredentials,
//   setCurrentTenant,
//   logout,
// } = authSlice.actions;

// export default authSlice.reducer;
