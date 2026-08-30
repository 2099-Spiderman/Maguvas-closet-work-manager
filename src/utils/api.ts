import { WorkOrder, ChatMessage, AppStats, Priority, OrderStatus, UserProfile } from '../types';

export const API = {
  // User & Auth Endpoints
  async getUsers(): Promise<UserProfile[]> {
    const res = await fetch('/api/users');
    if (!res.ok) throw new Error('Failed to fetch tailors list');
    return res.json();
  },

  async getTailors(): Promise<UserProfile[]> {
    const res = await fetch('/api/users');
    if (!res.ok) throw new Error('Failed to fetch tailors list');
    return res.json();
  },

  async login(
    usernameOrIdentifier: string,
    passwordOrPin: string,
    role?: string
  ): Promise<{ success: boolean; user: UserProfile }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: usernameOrIdentifier,
        password: passwordOrPin,
        nameOrPhone: usernameOrIdentifier,
        pin: passwordOrPin,
        role,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Authentication failed');
    return data;
  },

  async registerTailor(data: {
    username: string;
    password: string;
    name: string;
    phone?: string;
    specialities: string[];
    experienceYears?: number;
    bio?: string;
  }): Promise<{ success: boolean; user: UserProfile }> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...data,
        pin: data.password.slice(0, 4),
      }),
    });
    const resData = await res.json();
    if (!res.ok) throw new Error(resData.error || 'Registration failed');
    return resData;
  },

  async updateUser(id: string, data: Partial<UserProfile>): Promise<UserProfile> {
    const res = await fetch(`/api/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const resData = await res.json();
    if (!res.ok) throw new Error(resData.error || 'Failed to update profile');
    return resData;
  },

  // Work Orders Endpoints
  async getOrders(userId?: string, role?: string, tailorFilter?: string): Promise<WorkOrder[]> {
    const params = new URLSearchParams();
    if (userId) params.set('userId', userId);
    if (role) params.set('role', role);
    if (tailorFilter) params.set('tailorFilter', tailorFilter);

    const res = await fetch(`/api/orders?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch orders');
    return res.json();
  },

  async getHistory(userId?: string, role?: string, tailorFilter?: string): Promise<WorkOrder[]> {
    const params = new URLSearchParams();
    if (userId) params.set('userId', userId);
    if (role) params.set('role', role);
    if (tailorFilter) params.set('tailorFilter', tailorFilter);

    const res = await fetch(`/api/orders/history?${params.toString()}`);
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

  async markAsReceived(id: string, receivedNotes?: string, rating?: number): Promise<{ success: boolean; receivedOrder: WorkOrder }> {
    const res = await fetch(`/api/orders/${id}/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ receivedNotes, rating }),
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

  async deleteOrder(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`/api/orders/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete order');
    return res.json();
  },

  async addComment(orderId: string, sender: string, text: string, senderRole?: string) {
    const res = await fetch(`/api/orders/${orderId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender, senderRole, text }),
    });
    if (!res.ok) throw new Error('Failed to add comment');
    return res.json();
  },

  // Workshop Chat Endpoints
  async getMessages(userId?: string, role?: string): Promise<ChatMessage[]> {
    const params = new URLSearchParams();
    if (userId) params.set('userId', userId);
    if (role) params.set('role', role);

    const res = await fetch(`/api/messages?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch messages');
    return res.json();
  },

  async sendMessage(
    senderName: string,
    text: string,
    recipientName?: string,
    senderId?: string,
    orderRefId?: string,
    orderRefTitle?: string
  ): Promise<ChatMessage> {
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        senderName,
        text,
        recipientName,
        senderId,
        orderRefId,
        orderRefTitle,
      }),
    });
    if (!res.ok) throw new Error('Failed to send message');
    return res.json();
  },

  // Stats
  async getStats(userId?: string, role?: string): Promise<AppStats> {
    const params = new URLSearchParams();
    if (userId) params.set('userId', userId);
    if (role) params.set('role', role);

    const res = await fetch(`/api/stats?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
  },
};
