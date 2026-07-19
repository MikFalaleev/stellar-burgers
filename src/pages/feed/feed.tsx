import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { FC, useEffect } from 'react';

import { useDispatch, useSelector } from '../../services/store';
import { feedConnect, feedDisconnect } from '@slices';
import { selectFeedConnected, selectFeedOrders } from '@selectors';

const WS_BASE_URL = (process.env.BURGER_API_URL || '')
  .replace(/^http/, 'ws')
  .replace(/\/api\/?$/, '');

export const Feed: FC = () => {
  const dispatch = useDispatch();
  const orders = useSelector(selectFeedOrders);
  const isConnected = useSelector(selectFeedConnected);

  useEffect(() => {
    dispatch(feedConnect(`${WS_BASE_URL}/orders/all`));
    return () => {
      dispatch(feedDisconnect());
    };
  }, [dispatch]);

  const handleGetFeeds = () => {
    dispatch(feedConnect(`${WS_BASE_URL}/orders/all`));
  };

  if (!isConnected && !orders.length) {
    return <Preloader />;
  }

  return <FeedUI orders={orders} handleGetFeeds={handleGetFeeds} />;
};
