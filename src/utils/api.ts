import { WorkOrder, ChatMessage, AppStats, Priority, OrderStatus } from '../types';

export const API = {
  async getOrders(): Promise<WorkOrder[]> {
    const res = await fetch('/api/orders');
    if (!res.ok) throw new Error('Failed to fetch orders');
    return res.json();
  },

  async getHistory(): Promise<WorkOrder[]> {
    const res = await fetch('/api/orders/history');
    if (!res.ok) throw new Error('Failed to fetch order history');
    return res.json();
  },

  async createOrder(data: Partial<WorkOrder>): Promise<WorkOrder> {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create order');
    return res.json();
  },

  async updateOrder(id: string, updates: Partial<WorkOrder>): Promise<WorkOrder> {
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error('Failed to update order');
    return res.json();
  },

  async updateStatus(id: string, status: OrderStatus): Promise<WorkOrder> {
    return this.updateOrder(id, { status });
  },

  async updatePriority(id: string, priority: Priority): Promise<WorkOrder> {
    return this.updateOrder(id, { priority });
  },

  async markAsReceived(id: string, notes?: string, rating?: number): Promise<{ success: boolean; receivedOrder: WorkOrder }> {
    const res = await fetch(`/api/orders/${id}/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ receivedNotes: notes, rating }),
    });
    if (!res.ok) throw new Error('Failed to mark order as received');
    return res.json();
  },

  async restoreOrder(id: string): Promise<{ success: boolean; restoredOrder: WorkOrder }> {
    const res = await fetch(`/api/orders/${id}/restore`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to restore order');
    return res.json();
  },

  async deleteOrder(id: string): Promise<{ success: boolean; id: string }> {
    const res = await fetch(`/api/orders/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete order');
    return res.json();
  },

  async addComment(orderId: string, sender: string, text: string) {
    const res = await fetch(`/api/orders/${orderId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender, text }),
    });
    if (!res.ok) throw new Error('Failed to add comment');
    return res.json();
  },

  async getMessages(): Promise<ChatMessage[]> {
    const res = await fetch('/api/messages');
    if (!res.ok) throw new Error('Failed to fetch messages');
    return res.json();
  },

  async sendMessage(sender: string, text: string, orderRefId?: string, orderRefTitle?: string): Promise<ChatMessage> {
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender, text, orderRefId, orderRefTitle }),
    });
    if (!res.ok) throw new Error('Failed to send message');
    return res.json();
  },

  async getStats(): Promise<AppStats> {
    const res = await fetch('/api/stats');
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
  },
};
