import React, { useState, useEffect, useRef } from 'react';
import { AdminLayout, AdminView } from './AdminLayout';
import { AdminLogin } from './AdminLogin';
import { AdminDashboard } from './AdminDashboard';
import { AdminOrders } from './AdminOrders';
import { AdminSmartReports } from './AdminSmartReports';
import { AdminCustomers } from './AdminCustomers';
import { AdminMenu } from './AdminMenu';
import { AdminWorkingHours } from './AdminWorkingHours';
import { AdminSettings } from './AdminSettings';
import { AdminLiveOrders } from './AdminLiveOrders';
import { useAppData } from '../context/AppDataContext';
import { useNotifications } from '../context/NotificationContext';
import { NotificationToast } from '../components/NotificationToast';
import { NotificationPermissionBanner } from '../components/NotificationPermissionBanner';
import { adminRingtone } from '../utils/adminRingtone';
import { RingingOrderAlert } from './RingingOrderAlert';
import { TestSoundButton } from './TestSoundButton';
import { AdminMobileDashboard } from './AdminMobileDashboard';
import {
  sendPushNotification,
  orderNotificationTemplates,
  vibratePhone,
} from '../utils/pushNotifications';
import { initializeFCM, sendNotificationToRole } from '../firebase/fcmManager';

interface AdminAppProps {
  onExitToCustomer: () => void;
}

export const AdminApp: React.FC<AdminAppProps> = ({ onExitToCustomer }) => {
  // Use SHARED order state from context
  const { adminOrders: orders, updateOrderStatus } = useAppData();
  const { notifications, dismissNotification, addNotification } = useNotifications();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentView, setCurrentView] = useState<AdminView>('live-orders');

  // Auto-detect mobile screen for choosing mobile vs desktop layout
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  // Show desktop layout option when user manually opens it
  const [forceDesktop, setForceDesktop] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Track previous order count to detect new orders
  const previousOrderIdsRef = useRef<Set<string>>(new Set());

  // Track previous order statuses to detect updates (so admin can FCM-notify customer)
  const previousOrderStatusesRef = useRef<Map<string, string>>(new Map());

  // Initialize FCM for admin after login
  useEffect(() => {
    if (isLoggedIn) {
      initializeFCM('admin').catch((e) => console.warn('[Admin] FCM init failed', e));
    } else {
      // Stop the ringtone when admin logs out
      adminRingtone.stopRinging();
    }
    return () => {
      adminRingtone.stopRinging();
    };
  }, [isLoggedIn]);

  // When admin updates an order status, notify the customer via FCM
  useEffect(() => {
    if (!isLoggedIn) return;
    const prevStatuses = previousOrderStatusesRef.current;

    orders.forEach((order) => {
      const prevStatus = prevStatuses.get(order.id);
      // Only fire when status actually changed (skip initial render)
      if (prevStatus && prevStatus !== order.status) {
        // Stop ringtone for this order if admin moved it forward (acknowledged)
        if (prevStatus === 'new') {
          adminRingtone.acknowledgeOrder(order.id);
        }
        let payload;
        switch (order.status) {
          case 'preparing':
            payload = orderNotificationTemplates.orderPreparing(order.id);
            break;
          case 'baking':
            payload = orderNotificationTemplates.orderBaking(order.id);
            break;
          case 'delivering':
            payload = orderNotificationTemplates.orderDelivering(order.id, order.driver || 'الكابتن');
            break;
          case 'delivered':
            payload = orderNotificationTemplates.orderDelivered(order.id);
            break;
        }
        if (payload) {
          // Send FCM notification to customer (cross-device via message bus or real FCM)
          sendNotificationToRole('customer', payload).catch(() => {});
        }
      }
      prevStatuses.set(order.id, order.status);
    });
  }, [orders, isLoggedIn]);

  // === Detect NEW orders and notify admin ===
  useEffect(() => {
    if (!isLoggedIn) return;

    const currentIds = new Set(orders.map((o) => o.id));
    const previousIds = previousOrderIdsRef.current;

    // Find newly added orders (not in previous set)
    const newOrders = orders.filter((o) => !previousIds.has(o.id) && o.status === 'new');

    // Skip on first render to avoid notifying about initial mock data
    if (previousIds.size > 0 && newOrders.length > 0) {
      newOrders.forEach((order) => {
        // In-app toast
        addNotification({
          type: 'order-new',
          title: '🔔 طلب جديد وصل!',
          message: `طلب جديد رقم ${order.id.slice(-6)} من ${order.customerName} - ${order.total} ج.م`,
          icon: '🔔',
        });

        // === Start the Talabat-style continuous ringtone! ===
        // This will ring repeatedly until admin clicks "Acknowledge" or starts preparing the order
        adminRingtone.startRinging(order.id);

        // === REAL PHONE PUSH NOTIFICATION for admin (works even if app in background) ===
        const adminPayload = orderNotificationTemplates.newOrderForAdmin(
          order.id,
          order.customerName,
          order.total
        );
        sendPushNotification(adminPayload).catch(() => {});

        // === Send via FCM (cross-device) ===
        sendNotificationToRole('admin', adminPayload).catch(() => {});

        // Strong vibration to grab attention
        vibratePhone([500, 200, 500, 200, 500]);
      });
    }

    previousOrderIdsRef.current = currentIds;
  }, [orders, isLoggedIn, addNotification]);

  // Count new/active orders for notification badge
  const activeOrderCount = orders.filter((o) =>
    ['new', 'preparing', 'baking', 'delivering'].includes(o.status)
  ).length;

  if (!isLoggedIn) {
    return <AdminLogin onLogin={() => setIsLoggedIn(true)} onExit={onExitToCustomer} />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <AdminDashboard orders={orders} onGoToOrders={() => setCurrentView('live-orders')} />;
      case 'live-orders':
        return <AdminLiveOrders orders={orders} onUpdateStatus={updateOrderStatus} />;
      case 'orders':
        return <AdminOrders orders={orders} onUpdateStatus={updateOrderStatus} />;
      case 'reports':
        return <AdminSmartReports orders={orders} />;
      case 'customers':
        return <AdminCustomers orders={orders} />;
      case 'menu':
        return <AdminMenu />;
      case 'hours':
        return <AdminWorkingHours />;
      case 'settings':
        return <AdminSettings />;
    }
  };

  // === Mobile View (Burgundy KPI Dashboard) ===
  const useMobileView = isMobile && !forceDesktop;

  if (useMobileView) {
    return (
      <>
        <AdminMobileDashboard
          onExitToCustomer={onExitToCustomer}
          onOpenDrawer={() => setForceDesktop(true)}
        />

        {/* Notification Toasts - Fixed top center */}
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[999] pointer-events-none w-full max-w-md px-4">
          <NotificationToast notifications={notifications} onDismiss={dismissNotification} />
        </div>

        {/* Ringing Alert */}
        <RingingOrderAlert onGoToOrders={() => {}} />

        {/* Test Sound Button (floating) */}
        <TestSoundButton />
      </>
    );
  }

  // === Desktop View (Sidebar + Full pages) ===
  return (
    <>
      <AdminLayout
        currentView={currentView}
        onChangeView={setCurrentView}
        onExitAdmin={() => {
          if (isMobile) {
            // On mobile: return to mobile dashboard instead of customer app
            setForceDesktop(false);
          } else {
            onExitToCustomer();
          }
        }}
        notifications={activeOrderCount}
      >
        {/* Mobile: button to go back to mobile dashboard */}
        {isMobile && (
          <button
            onClick={() => setForceDesktop(false)}
            className="w-full mb-3 py-2 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md"
            style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
          >
            📱 العودة للوحة التحكم على الموبايل
          </button>
        )}

        {/* Permission banner shown at top of admin content */}
        <div className="mb-4">
          <NotificationPermissionBanner />
        </div>
        {renderView()}
      </AdminLayout>

      {/* Notification Toasts - Fixed top center */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[999] pointer-events-none w-full max-w-md">
        <NotificationToast notifications={notifications} onDismiss={dismissNotification} />
      </div>

      {/* === Ringing Order Alert (Talabat-style) === */}
      <RingingOrderAlert onGoToOrders={() => setCurrentView('live-orders')} />

      {/* === Floating Test Sound Button (always visible for testing) === */}
      <TestSoundButton />
    </>
  );
};
