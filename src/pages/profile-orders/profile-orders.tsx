import { ProfileOrdersUI } from '@ui-pages';
import { FC, useEffect } from 'react';

import { useDispatch, useSelector } from '../../services/store';
import { userOrdersConnect, userOrdersDisconnect } from '@slices';
import { selectUserOrders } from '@selectors';
import { getCookie } from '../../utils/cookie';

const WS_BASE_URL = (process.env.BURGER_API_URL || '')
  .replace(/^http/, 'ws')
  .replace(/\/api\/?$/, '');

export const ProfileOrders: FC = () => {
  const dispatch = useDispatch();
  const orders = useSelector(selectUserOrders);

  useEffect(() => {
    const token = (getCookie('accessToken') || '').replace('Bearer ', '');
    dispatch(userOrdersConnect(`${WS_BASE_URL}/orders?token=${token}`));
    return () => {
      dispatch(userOrdersDisconnect());
    };
  }, [dispatch]);

  return <ProfileOrdersUI orders={orders} />;
};
