import React, { useState, useEffect, useCallback } from 'react';
import { WorkOrder, ChatMessage, UserRole, OrderStatus, Priority } from './types';
import { API } from './utils/api';
import { Header } from './components/Header';
import { KanbanBoard } from './components/KanbanBoard';
import { OrderFormModal } from './components/OrderFormModal';
import { OrderDetailModal } from './components/OrderDetailModal';
import { OrderHistoryView } from './components/OrderHistoryView';
import { WorkshopChat } from './components/WorkshopChat';
import { UserSelectorModal } from './components/UserSelectorModal';
import { ImageViewerModal } from './components/ImageViewerModal';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserRole>(() => {
    const saved = localStorage.getItem('maguvas_studio_user');
    return (saved === 'Swetha' || saved === 'Maguvas') ? saved : 'Maguvas';
  });

  const [activeTab, setActiveTab] = useState<'board' | 'history' | 'chat'>('board');
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [history, setHistory] = useState<WorkOrder[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modals
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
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

  const handleSelectUser = (user: UserRole) => {
    setCurrentUser(user);
    localStorage.setItem('maguvas_studio_user', user);
    showToast(`Switched account to ${user}`, 'success');
  };

  // Fetch all state from server
  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsRefreshing(true);
    try {
      const [fetchedOrders, fetchedHistory, fetchedMessages] = await Promise.all([
        API.getOrders(),
        API.getHistory(),
        API.getMessages(),
      ]);

      setOrders(fetchedOrders);
      setHistory(fetchedHistory);
      setMessages(fetchedMessages);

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
  }, []);

  // Initial load
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Periodic background polling sync every 3.5s for real-time collaboration
  useEffect(() => {
    const interval = setInterval(() => {
      loadData(true);
    }, 3500);
    return () => clearInterval(interval);
  }, [loadData]);

  // Create or Update Work Order
  const handleSaveOrder = async (orderData: Partial<WorkOrder>) => {
    try {
      if (editingOrder) {
        const updated = await API.updateOrder(editingOrder.id, orderData);
        setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
        showToast(`Order ${updated.orderNumber} updated successfully!`, 'success');
      } else {
        const created = await API.createOrder(orderData);
        setOrders((prev) => [created, ...prev]);
        showToast(`Work order for ${created.customerName} assigned to Swetha!`, 'success');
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
        assigned: 'Assigned',
        in_progress: 'In Progress',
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
      const result = await API.markAsReceived(order.id, 'Received and approved by Maguvas');
      if (result.success) {
        showToast(`Dress for ${order.customerName} marked as Received & saved in History!`, 'success');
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
        showToast('Order restored back to active work board', 'success');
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
  const handleAddComment = async (orderId: string, sender: UserRole, text: string) => {
    try {
      const newComment = await API.addComment(orderId, sender, text);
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
  const handleSendMessage = async (text: string, orderRefId?: string, orderRefTitle?: string) => {
    try {
      const newMsg = await API.sendMessage(currentUser, text, orderRefId, orderRefTitle);
      setMessages((prev) => [...prev, newMsg]);
    } catch (err) {
      showToast('Failed to send chat message', 'error');
    }
  };

  const handleOpenImage = (url: string, title: string) => {
    setImageModal({ isOpen: true, url, title });
  };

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

      {/* Main App Header */}
      <Header
        currentUser={currentUser}
        onSwitchUser={() => setIsUserModalOpen(true)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenNewOrder={() => {
          setEditingOrder(null);
          setIsOrderFormOpen(true);
        }}
        activeOrdersCount={orders.length}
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
            activeOrders={orders}
            onSendMessage={handleSendMessage}
            onSelectOrder={(ord) => setSelectedDetailOrder(ord)}
          />
        )}
      </main>

      {/* Modal: User/Persona Switcher */}
      <UserSelectorModal
        isOpen={isUserModalOpen}
        currentUser={currentUser}
        onSelectUser={handleSelectUser}
        onClose={() => setIsUserModalOpen(false)}
      />

      {/* Modal: Order Creation / Editing (Maguvas) */}
      <OrderFormModal
        isOpen={isOrderFormOpen}
        onClose={() => {
          setIsOrderFormOpen(false);
          setEditingOrder(null);
        }}
        onSubmit={handleSaveOrder}
        initialData={editingOrder}
      />

      {/* Modal: Order Details & Card Chat */}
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
