import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TOrder } from '@utils-types';

export const feedConnect = createAction<string>('feed/wsConnect');
export const feedDisconnect = createAction('feed/wsDisconnect');

type TFeedWsMessage = {
  orders: TOrder[];
  total: number;
  totalToday: number;
};

const feedWsOpen = createAction('feed/wsOpen');
const feedWsClose = createAction('feed/wsClose');
const feedWsError = createAction<string>('feed/wsError');
const feedWsMessage = createAction<TFeedWsMessage>('feed/wsMessage');

export const feedSocketActions = {
  wsOpen: feedWsOpen,
  wsClose: feedWsClose,
  wsError: feedWsError,
  wsMessage: feedWsMessage
};

type TFeedState = {
  orders: TOrder[];
  total: number;
  totalToday: number;
  isConnected: boolean;
  error: string | null;
};

const initialState: TFeedState = {
  orders: [],
  total: 0,
  totalToday: 0,
  isConnected: false,
  error: null
};

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(feedWsOpen, (state) => {
        state.isConnected = true;
        state.error = null;
      })
      .addCase(feedWsClose, (state) => {
        state.isConnected = false;
      })
      .addCase(feedWsError, (state, action: PayloadAction<string>) => {
        state.error = action.payload;
      })
      .addCase(
        feedWsMessage,
        (state, action: PayloadAction<TFeedWsMessage>) => {
          state.orders = action.payload.orders;
          state.total = action.payload.total;
          state.totalToday = action.payload.totalToday;
        }
      );
  }
});

export const feedReducer = feedSlice.reducer;
