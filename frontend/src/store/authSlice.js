import { createSlice } from '@reduxjs/toolkit';

const saved = localStorage.getItem('hrm_user');

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: localStorage.getItem('hrm_token') || null,
    user:  saved ? JSON.parse(saved) : null,
  },
  reducers: {
    setCredentials(state, { payload }) {
      state.token = payload.token;
      state.user  = payload.user;
      localStorage.setItem('hrm_token', payload.token);
      localStorage.setItem('hrm_user',  JSON.stringify(payload.user));
    },
    logout(state) {
      state.token = null;
      state.user  = null;
      localStorage.removeItem('hrm_token');
      localStorage.removeItem('hrm_user');
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
