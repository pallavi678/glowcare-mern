import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    loading: false,
    globalMessage: null,
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setGlobalMessage: (state, action) => {
      state.globalMessage = action.payload;
    },
    clearGlobalMessage: (state) => {
      state.globalMessage = null;
    },
  },
});

export const { setLoading, setGlobalMessage, clearGlobalMessage } = uiSlice.actions;
export default uiSlice.reducer;
