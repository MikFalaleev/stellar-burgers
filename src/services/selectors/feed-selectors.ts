import { RootState } from '../store';

export const selectFeedOrders = (state: RootState) => state.feed.orders;

export const selectFeedTotal = (state: RootState) => state.feed.total;

export const selectFeedTotalToday = (state: RootState) => state.feed.totalToday;

export const selectFeedConnected = (state: RootState) => state.feed.isConnected;

export const selectFeedError = (state: RootState) => state.feed.error;
