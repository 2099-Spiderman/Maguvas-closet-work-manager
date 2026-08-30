import React, { useState, useEffect, useCallback } from 'react';
import { WorkOrder, ChatMessage, UserProfile, OrderStatus, Priority } from './types';
import { API } from './utils/api';
import { LoginPage } from './components/LoginPage';
import { Header } from './components/Header';
import { KanbanBoard } from './components/KanbanBoard';
import { OrderFormModal } from './components/OrderFormModal';
import { OrderDetailModal } from './components/OrderDetailModal';
import { OrderHistoryView } from './components/OrderHistoryView';
import { WorkshopChat } from './components/WorkshopChat';
import { AuthModal } from './components/AuthModal';
import { TailorsDirectoryModal } from './components/TailorsDirectoryModal';
import { ImageViewerModal } from './components/ImageViewerModal';
import { AlertCircle, CheckCircle2, ShieldCheck, Lock } from 'lucide-react';

export default function App() {
  // Current Authenticated User (saved in localStorage session)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('maguvas_auth_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (_) {}
    }
    return null; // When null, displays dedicated LoginPage
  });

  const [activeTab, setActiveTab] = useState<'board' | 'history' | 'chat'>('board');
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [history, setHistory] = useState<WorkOrder[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [tailors, setTailors] = useState<UserProfile[]>([]);
  const [tailorFilter, setTailorFilter] = useState<string>('all');
  const [selectedTailorChat, setSelectedTailorChat] = useState<string>('Swetha');
  const [assignDefaultTailor, setAssignDefaultTailor] = useState<string>('Swetha');

  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modals
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isTailorsDirectoryOpen, setIsTailorsDirectoryOpen] = useState(false);
  const [isOrderFormOpen, setIsOrderFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<WorkOrder | null>(null);
  const [selectedDetailOrder, setSelectedDetailOrder] = useState<WorkOrder | null>(null);
  const [imageModal, setImageModal] = useState<{ isOpen: boolean; url: string; title: string }>({
    isOpen: false,
    url: '',
    title: '',
  });

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Auth Success Callback (From Login Page or Auth Modal)
  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('maguvas_auth_user', JSON.stringify(user));
    if (user.role === 'tailor') {
      setSelectedTailorChat(user.name);
    }
    showToast(
      `Welcome ${user.name}! Logged in as ${user.role === 'owner' ? 'Atelier Owner (Mother)' : 'Craft Specialist'}`,
      'success'
    );
  };

  // Logout Callback
  const handleLogout = () => {
    localStorage.removeItem('maguvas_auth_user');
    setCurrentUser(null);
    setOrders([]);
    setHistory([]);
    setMessages([]);
    showToast('You have been logged out successfully.', 'success');
  };

  // Fetch all state from server based on current authenticated user
  const loadData = useCallback(async (isSilent = false) => {
    if (!currentUser) return;
    if (!isSilent) setIsRefreshing(true);
    try {
      const [fetchedOrders, fetchedHistory, fetchedMessages, fetchedTailors] = await Promise.all([
        API.getOrders(currentUser.id, currentUser.role),
        API.getHistory(currentUser.id, currentUser.role),
        API.getMessages(currentUser.id, currentUser.role),
        API.getTailors(),
      ]);

      setOrders(fetchedOrders);
      setHistory(fetchedHistory);
      setMessages(fetchedMessages);
      setTailors(fetchedTailors);

      // Keep detail modal updated with latest order data if open
      setSelectedDetailOrder((prev) => {
        if (!prev) return null;
        const inActive = fetchedOrders.find((o) => o.id === prev.id);
        if (inActive) return inActive;
        const inHistory = fetchedHistory.find((o) => o.id === prev.id);
        return inHistory || prev;
      });
    } catch (err: any) {
      console.error('Data load error:', err);
      if (!isSilent) {
        showToast('Unable to connect to studio server. Retrying...', 'error');
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [currentUser]);

  // Initial load when user logs in or switches
  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser, loadData]);

  // Periodic background sync every 4s for multi-user collaboration
  useEffect(() => {
    if (!currentUser) return;
    const interval = setInterval(() => {
      loadData(true);
    }, 4000);
    return () => clearInterval(interval);
  }, [currentUser, loadData]);

  // Mother creates or updates work order
  const handleSaveOrder = async (orderData: Partial<WorkOrder>) => {
    try {
      if (editingOrder) {
        const updated = await API.updateOrder(editingOrder.id, orderData);
        setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
        showToast(`Order ${updated.orderNumber} updated successfully!`, 'success');
      } else {
        const created = await API.createOrder(orderData);
        setOrders((prev) => [created, ...prev]);
        showToast(`Work order for ${created.customerName} assigned to ${created.assignedTo}!`, 'success');
      }
      setEditingOrder(null);
      setIsOrderFormOpen(false);
    } catch (err: any) {
      showToast(err.message || 'Failed to save order', 'error');
      throw err;
    }
  };

  // Change Status (Drag & Drop or Manual)
  const handleStatusChange = async (id: string, newStatus: OrderStatus) => {
    // Optimistic update
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: newStatus, updatedAt: new Date().toISOString() } : o))
    );

    try {
      const updated = await API.updateStatus(id, newStatus);
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
      
      const statusLabels: Record<OrderStatus, string> = {
        assigned: 'Pending',
        in_progress: 'Tailoring',
        ready: 'Ready',
        dispatched: 'Dispatched',
        shipped: 'Shipped',
        received: 'Received',
      };
      showToast(`Status updated to "${statusLabels[newStatus]}"`, 'success');
    } catch (err) {
      showToast('Failed to update status on server', 'error');
      loadData(true);
    }
  };

  // Change Priority
  const handlePriorityChange = async (id: string, newPriority: Priority) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, priority: newPriority } : o))
    );
    try {
      const updated = await API.updatePriority(id, newPriority);
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
      showToast(`Priority changed to ${newPriority.toUpperCase()}`, 'success');
    } catch (err) {
      showToast('Failed to update priority', 'error');
      loadData(true);
    }
  };

  // Mark as Received by Maguvas (Moves card to history archive)
  const handleMarkReceived = async (order: WorkOrder) => {
    // Optimistic removal from active
    setOrders((prev) => prev.filter((o) => o.id !== order.id));
    const receivedOrder: WorkOrder = {
      ...order,
      status: 'received',
      receivedAt: new Date().toISOString(),
    };
    setHistory((prev) => [receivedOrder, ...prev]);

    try {
      const result = await API.markAsReceived(order.id, 'Received and inspected by Maguvas');
      if (result.success) {
        showToast(`Dress for ${order.customerName} marked as Received & saved in Archive!`, 'success');
      }
    } catch (err) {
      showToast('Failed to archive order on server', 'error');
      loadData(true);
    }
  };

  // Restore order from history back to active
  const handleRestoreOrder = async (id: string) => {
    try {
      const res = await API.restoreOrder(id);
      if (res.success) {
        setHistory((prev) => prev.filter((o) => o.id !== id));
        setOrders((prev) => [res.restoredOrder, ...prev]);
        showToast('Order restored back to active board', 'success');
      }
    } catch (err) {
      showToast('Failed to restore order', 'error');
    }
  };

  // Delete Order
  const handleDeleteOrder = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    try {
      await API.deleteOrder(id);
      setOrders((prev) => prev.filter((o) => o.id !== id));
      setHistory((prev) => prev.filter((o) => o.id !== id));
      if (selectedDetailOrder?.id === id) setSelectedDetailOrder(null);
      showToast('Order deleted', 'success');
    } catch (err) {
      showToast('Failed to delete order', 'error');
    }
  };

  // Add Comment on Order Card
  const handleAddComment = async (
    orderId: string,
    sender: string,
    text: string,
    senderRole?: string
  ) => {
    try {
      const newComment = await API.addComment(orderId, sender, text, senderRole);
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === orderId) {
            return {
              ...o,
              comments: [...(o.comments || []), newComment],
            };
          }
          return o;
        })
      );
      if (selectedDetailOrder?.id === orderId) {
        setSelectedDetailOrder((prev) =>
          prev ? { ...prev, comments: [...(prev.comments || []), newComment] } : null
        );
      }
      showToast('Comment sent', 'success');
    } catch (err) {
      showToast('Failed to send comment', 'error');
    }
  };

  // Send Workshop Chat Message
  const handleSendMessage = async (
    text: string,
    recipientName?: string,
    orderRefId?: string,
    orderRefTitle?: string
  ) => {
    try {
      const newMsg = await API.sendMessage(
        currentUser?.name || 'Maguvas',
        text,
        recipientName || 'Swetha',
        currentUser?.id,
        orderRefId,
        orderRefTitle
      );
      setMessages((prev) => [...prev, newMsg]);
    } catch (err) {
      showToast('Failed to send chat message', 'error');
    }
  };

  const handleOpenImage = (url: string, title: string) => {
    setImageModal({ isOpen: true, url, title });
  };

  // Assign work directly from directory
  const handleAssignWorkFromDirectory = (tailorName: string) => {
    setAssignDefaultTailor(tailorName);
    setEditingOrder(null);
    setIsOrderFormOpen(true);
  };

  // If user is NOT authenticated, render the dedicated Login / Sign Up page
  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans selection:bg-blue-200">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-5 duration-200">
          <div
            className={`px-3.5 py-2 rounded-lg shadow-xl flex items-center space-x-2 text-xs font-semibold border ${
              toastMessage.type === 'success'
                ? 'bg-slate-900 text-white border-slate-800'
                : 'bg-rose-900 text-rose-50 border-rose-800'
            }`}
          >
            {toastMessage.type === 'success' ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-rose-300 shrink-0" />
            )}
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Main App Header with User Info & Logout */}
      <Header
        currentUser={currentUser}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenNewOrder={() => {
          setEditingOrder(null);
          setIsOrderFormOpen(true);
        }}
        onOpenTailorsDirectory={() => setIsTailorsDirectoryOpen(true)}
        activeOrdersCount={orders.length}
        tailorsCount={tailors.filter((t) => t.role === 'tailor').length}
        unreadCount={0}
        onRefresh={() => loadData(false)}
        isRefreshing={isRefreshing}
      />

      {/* Main View Area */}
      <main className="flex-1">
        {activeTab === 'board' && (
          <KanbanBoard
            orders={orders}
            currentUser={currentUser}
            tailors={tailors}
            tailorFilter={tailorFilter}
            onTailorFilterChange={setTailorFilter}
            onViewDetails={(ord) => setSelectedDetailOrder(ord)}
            onEditOrder={(ord) => {
              setEditingOrder(ord);
              setIsOrderFormOpen(true);
            }}
            onDeleteOrder={handleDeleteOrder}
            onStatusChange={handleStatusChange}
            onPriorityChange={handlePriorityChange}
            onMarkReceived={handleMarkReceived}
            onOpenNewOrder={() => {
              setEditingOrder(null);
              setIsOrderFormOpen(true);
            }}
            onImageClick={handleOpenImage}
          />
        )}

        {activeTab === 'history' && (
          <OrderHistoryView
            historyOrders={history}
            currentUser={currentUser}
            onRestoreOrder={handleRestoreOrder}
            onDeleteHistoryOrder={handleDeleteOrder}
            onViewDetails={(ord) => setSelectedDetailOrder(ord)}
            onImageClick={handleOpenImage}
          />
        )}

        {activeTab === 'chat' && (
          <WorkshopChat
            messages={messages}
            currentUser={currentUser}
            tailors={tailors}
            selectedTailorChat={selectedTailorChat}
            onSelectTailorChat={setSelectedTailorChat}
            activeOrders={orders}
            onSendMessage={handleSendMessage}
            onSelectOrder={(ord) => setSelectedDetailOrder(ord)}
          />
        )}
      </main>

      {/* Modal: Secure Multi-User Auth & Account Switcher */}
      <AuthModal
        isOpen={isAuthModalOpen}
        currentUser={currentUser}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        onRefreshUsers={() => loadData(true)}
      />

      {/* Modal: Tailors & Craftsmen Directory (Mother inspects specialities & workloads) */}
      <TailorsDirectoryModal
        isOpen={isTailorsDirectoryOpen}
        tailors={tailors}
        onClose={() => setIsTailorsDirectoryOpen(false)}
        onAssignWorkToTailor={handleAssignWorkFromDirectory}
      />

      {/* Modal: Work Order Creation / Assignment (Mother / Owner Only) */}
      <OrderFormModal
        isOpen={isOrderFormOpen}
        onClose={() => {
          setIsOrderFormOpen(false);
          setEditingOrder(null);
        }}
        onSubmit={handleSaveOrder}
        initialData={editingOrder}
        tailors={tailors}
        defaultAssignedTo={assignDefaultTailor}
      />

      {/* Modal: Order Details & Direct Comments */}
      <OrderDetailModal
        isOpen={!!selectedDetailOrder}
        order={selectedDetailOrder}
        currentUser={currentUser}
        onClose={() => setSelectedDetailOrder(null)}
        onStatusChange={handleStatusChange}
        onPriorityChange={handlePriorityChange}
        onMarkReceived={handleMarkReceived}
        onEditOrder={(ord) => {
          setSelectedDetailOrder(null);
          setEditingOrder(ord);
          setIsOrderFormOpen(true);
        }}
        onDeleteOrder={handleDeleteOrder}
        onAddComment={handleAddComment}
        onImageClick={handleOpenImage}
      />

      {/* Modal: High-Res Image Inspection */}
      <ImageViewerModal
        isOpen={imageModal.isOpen}
        imageUrl={imageModal.url}
        title={imageModal.title}
        onClose={() => setImageModal({ isOpen: false, url: '', title: '' })}
      />
    </div>
  );
}
