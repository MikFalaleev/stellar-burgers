import { RootState } from '../store';

export const selectUserOrders = (state: RootState) => state.userOrders.orders;

export const selectUserOrdersConnected = (state: RootState) =>
  state.userOrders.isConnected;

export const selectUserOrdersError = (state: RootState) =>
  state.userOrders.error;
