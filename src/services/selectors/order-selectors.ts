import { RootState } from '../store';

export const selectOrderRequest = (state: RootState) =>
  state.order.orderRequest;

export const selectOrderModalData = (state: RootState) =>
  state.order.orderModalData;

export const selectOrderError = (state: RootState) => state.order.error;

export const selectOrderDetails = (state: RootState) =>
  state.order.orderDetails;

export const selectOrderDetailsLoading = (state: RootState) =>
  state.order.isOrderDetailsLoading;
