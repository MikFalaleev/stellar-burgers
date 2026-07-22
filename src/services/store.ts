import { combineReducers, configureStore } from '@reduxjs/toolkit';

import {
  TypedUseSelectorHook,
  useDispatch as dispatchHook,
  useSelector as selectorHook
} from 'react-redux';

import {
  ingredientsReducer,
  authReducer,
  constructorReducer,
  orderReducer,
  feedReducer,
  userOrdersReducer,
  feedConnect,
  feedDisconnect,
  feedSocketActions,
  userOrdersConnect,
  userOrdersDisconnect,
  userOrdersSocketActions
} from '@slices';
import { socketMiddleware } from './middleware/socket-middleware';

const rootReducer = combineReducers({
  ingredients: ingredientsReducer,
  auth: authReducer,
  burgerConstructor: constructorReducer,
  order: orderReducer,
  feed: feedReducer,
  userOrders: userOrdersReducer
});

const feedSocketMiddleware = socketMiddleware({
  connect: feedConnect,
  disconnect: feedDisconnect,
  onOpen: feedSocketActions.wsOpen,
  onClose: feedSocketActions.wsClose,
  onError: feedSocketActions.wsError,
  onMessage: feedSocketActions.wsMessage
});

const userOrdersSocketMiddleware = socketMiddleware({
  connect: userOrdersConnect,
  disconnect: userOrdersDisconnect,
  onOpen: userOrdersSocketActions.wsOpen,
  onClose: userOrdersSocketActions.wsClose,
  onError: userOrdersSocketActions.wsError,
  onMessage: userOrdersSocketActions.wsMessage
});

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      feedSocketMiddleware,
      userOrdersSocketMiddleware
    ),
  devTools: process.env.NODE_ENV !== 'production'
});

export type RootState = ReturnType<typeof rootReducer>;

export type AppDispatch = typeof store.dispatch;

export const useDispatch: () => AppDispatch = () => dispatchHook();
export const useSelector: TypedUseSelectorHook<RootState> = selectorHook;

export default store;
