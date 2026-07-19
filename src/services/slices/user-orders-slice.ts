import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TOrder } from '@utils-types';

export const userOrdersConnect = createAction<string>('userOrders/wsConnect');
export const userOrdersDisconnect = createAction('userOrders/wsDisconnect');

type TUserOrdersWsMessage = {
  orders: TOrder[];
};

const userOrdersWsOpen = createAction('userOrders/wsOpen');
const userOrdersWsClose = createAction('userOrders/wsClose');
const userOrdersWsError = createAction<string>('userOrders/wsError');
const userOrdersWsMessage = createAction<TUserOrdersWsMessage>(
  'userOrders/wsMessage'
);

export const userOrdersSocketActions = {
  wsOpen: userOrdersWsOpen,
  wsClose: userOrdersWsClose,
  wsError: userOrdersWsError,
  wsMessage: userOrdersWsMessage
};

type TUserOrdersState = {
  orders: TOrder[];
  isConnected: boolean;
  error: string | null;
};

const initialState: TUserOrdersState = {
  orders: [],
  isConnected: false,
  error: null
};

const userOrdersSlice = createSlice({
  name: 'userOrders',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(userOrdersWsOpen, (state) => {
        state.isConnected = true;
        state.error = null;
      })
      .addCase(userOrdersWsClose, (state) => {
        state.isConnected = false;
      })
      .addCase(userOrdersWsError, (state, action: PayloadAction<string>) => {
        state.error = action.payload;
      })
      .addCase(
        userOrdersWsMessage,
        (state, action: PayloadAction<TUserOrdersWsMessage>) => {
          state.orders = action.payload.orders;
        }
      );
  }
});

export const userOrdersReducer = userOrdersSlice.reducer;
