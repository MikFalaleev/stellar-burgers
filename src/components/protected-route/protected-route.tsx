import { FC, ReactElement } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { Location } from 'react-router-dom';

import { Preloader } from '../ui/preloader';
import { useSelector } from '../../services/store';
import { selectIsAuthChecked, selectUser } from '@selectors';

type TProtectedRouteProps = {
  onlyUnAuth?: boolean;
  children: ReactElement;
};

export const ProtectedRoute: FC<TProtectedRouteProps> = ({
  onlyUnAuth = false,
  children
}) => {
  const isAuthChecked = useSelector(selectIsAuthChecked);
  const user = useSelector(selectUser);
  const location = useLocation();

  // пока не знаем, залогинен пользователь или нет - показываем лоадер
  if (!isAuthChecked) {
    return <Preloader />;
  }

  // роут только для неавторизованных (login/register/...),
  // а пользователь уже залогинен - уводим туда, откуда он пришёл (или на главную)
  if (onlyUnAuth && user) {
    const state = location.state as { from?: Location } | null;
    const from = state?.from?.pathname || '/';
    return <Navigate replace to={from} />;
  }

  // роут только для авторизованных, а пользователя нет - на форму логина,
  // запоминаем, откуда пришли, чтобы вернуть после входа
  if (!onlyUnAuth && !user) {
    return <Navigate replace to='/login' state={{ from: location }} />;
  }

  return children;
};
