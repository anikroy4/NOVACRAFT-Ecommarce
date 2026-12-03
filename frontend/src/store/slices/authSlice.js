import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  isFirebaseConfigured,
  signInWithFirebaseGooglePopup,
  signOutFromFirebase,
} from '../../config/firebase.js';
import { apiRequest, getAccessToken, setAccessToken } from '../../services/api.js';
import { notify } from './uiSlice.js';

export const hydrateAuth = createAsyncThunk('auth/hydrate', async () => {
  const cfg = await apiRequest('/auth/config', {}, false).catch(() => null);
  let user = null;

  try {
    if (getAccessToken()) {
      const res = await apiRequest('/auth/me');
      user = res.user;
    } else {
      const res = await apiRequest('/auth/refresh', { method: 'POST' }, false);
      setAccessToken(res.accessToken);
      user = res.user;
    }
  } catch {
    setAccessToken(null);
    user = null;
  }

  return {
    user,
    googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || cfg?.googleClientId || '',
    firebaseAdminConfigured: Boolean(cfg?.firebaseAdminConfigured),
  };
});

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const res = await apiRequest('/auth/register', { method: 'POST', body: payload });
      setAccessToken(res.accessToken);
      dispatch(notify(res.message, { link: res.emailPreviewUrl, linkLabel: 'Open Ethereal email' }));
      return res;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const res = await apiRequest('/auth/login', { method: 'POST', body: payload });
      setAccessToken(res.accessToken);
      dispatch(notify(`Welcome back, ${res.user.name}!`));
      return res;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const loginWithGoogleToken = createAsyncThunk(
  'auth/googleToken',
  async (credential, { dispatch, rejectWithValue }) => {
    try {
      const res = await apiRequest('/auth/google', { method: 'POST', body: { credential } });
      setAccessToken(res.accessToken);
      dispatch(notify(res.message, { link: res.emailPreviewUrl, linkLabel: 'Open Ethereal email' }));
      return res;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const loginWithFirebaseGoogle = createAsyncThunk(
  'auth/firebaseGoogle',
  async (_arg, { dispatch, rejectWithValue }) => {
    try {
      const { idToken } = await signInWithFirebaseGooglePopup();
      const res = await apiRequest('/auth/firebase', { method: 'POST', body: { idToken } });
      setAccessToken(res.accessToken);
      dispatch(notify(res.message, { link: res.emailPreviewUrl, linkLabel: 'Open Ethereal email' }));
      return res;
    } catch (err) {
      return rejectWithValue(err.message || 'Firebase Google sign-in failed.');
    }
  }
);

export const refreshCurrentUser = createAsyncThunk('auth/refreshMe', async (_, { rejectWithValue }) => {
  try {
    const res = await apiRequest('/auth/me');
    return res.user;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async (_, { dispatch }) => {
  try {
    await apiRequest('/auth/logout', { method: 'POST' }, false);
  } catch {
    // Ignore logout network error
  }
  await signOutFromFirebase();
  setAccessToken(null);
  dispatch(notify('Signed out.'));
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    loading: true,
    googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
    firebaseClientConfigured: isFirebaseConfigured,
    firebaseAdminConfigured: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(hydrateAuth.pending, (state) => {
        state.loading = true;
      })
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.googleClientId = action.payload.googleClientId;
        state.firebaseAdminConfigured = action.payload.firebaseAdminConfigured;
        state.loading = false;
      })
      .addCase(hydrateAuth.rejected, (state) => {
        state.user = null;
        state.loading = false;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
      })
      .addCase(loginWithGoogleToken.fulfilled, (state, action) => {
        state.user = action.payload.user;
      })
      .addCase(loginWithFirebaseGoogle.fulfilled, (state, action) => {
        state.user = action.payload.user;
      })
      .addCase(refreshCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      });
  },
});

export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const selectIsAdmin = (state) => state.auth.user?.role === 'admin';
export default authSlice.reducer;
