import {
  Middleware,
  MiddlewareAPI,
  ActionCreatorWithPayload,
  ActionCreatorWithoutPayload
} from '@reduxjs/toolkit';

type TWsActions = {
  connect: ActionCreatorWithPayload<string>;
  disconnect: ActionCreatorWithoutPayload;
  onOpen: ActionCreatorWithoutPayload;
  onClose: ActionCreatorWithoutPayload;
  onError: ActionCreatorWithPayload<string>;
  onMessage: ActionCreatorWithPayload<any>;
};

// generic middleware для WebSocket-соединения: подключение/отключение
// управляются экшенами connect/disconnect, а входящие сообщения сокета
// диспатчатся обратно в стор через onOpen/onClose/onError/onMessage
// (RootState здесь намеренно не используется - store.ts сам подключает
// этот middleware, импорт типа стора обратно создал бы циклическую
// зависимость и ломал вывод типов в других файлах)
export const socketMiddleware =
  (wsActions: TWsActions): Middleware =>
  (store: MiddlewareAPI) => {
    let socket: WebSocket | null = null;

    return (next) => (action) => {
      const { connect, disconnect, onOpen, onClose, onError, onMessage } =
        wsActions;

      if (connect.match(action)) {
        if (socket) socket.close();

        socket = new WebSocket(action.payload);

        socket.onopen = () => {
          store.dispatch(onOpen());
        };

        socket.onerror = () => {
          store.dispatch(onError('Ошибка соединения с сервером'));
        };

        socket.onmessage = (event) => {
          const data = JSON.parse(event.data);
          if (data.success === false) {
            store.dispatch(
              onError(data.message || 'Ошибка соединения с сервером')
            );
            return;
          }
          store.dispatch(onMessage(data));
        };

        socket.onclose = () => {
          store.dispatch(onClose());
        };
      }

      if (disconnect.match(action) && socket) {
        socket.close();
        socket = null;
      }

      return next(action);
    };
  };
