import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import {
  NotificationData,
  NotificationType,
  soundPlayer,
  showBrowserNotification,
} from '../utils/notifications';

interface NotificationContextValue {
  notifications: NotificationData[];
  addNotification: (data: Omit<NotificationData, 'id' | 'timestamp'>) => void;
  dismissNotification: (id: string) => void;
  clearAll: () => void;
  unreadCount: number;
  markAsRead: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const addNotification = useCallback(
    (data: Omit<NotificationData, 'id' | 'timestamp'>) => {
      const id = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const newNotif: NotificationData = {
        ...data,
        id,
        timestamp: Date.now(),
      };

      setNotifications((prev) => [newNotif, ...prev].slice(0, 20)); // Keep last 20

      // Play sound based on notification type
      playSoundForType(data.type);

      // Show browser notification
      showBrowserNotification(data.title, data.message, data.icon);
    },
    []
  );

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
    setReadIds(new Set());
  }, []);

  const markAsRead = useCallback((id: string) => {
    setReadIds((prev) => new Set(prev).add(id));
  }, []);

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        addNotification,
        dismissNotification,
        clearAll,
        unreadCount,
        markAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
};

function playSoundForType(type: NotificationType) {
  switch (type) {
    case 'order-new':
      soundPlayer.playNewOrder();
      break;
    case 'order-preparing':
    case 'order-baking':
    case 'order-delivering':
      soundPlayer.playOrderUpdate();
      break;
    case 'order-delivered':
      soundPlayer.playOrderDelivered();
      break;
    case 'warning':
      soundPlayer.playWarning();
      break;
    default:
      soundPlayer.playInfo();
  }
}
