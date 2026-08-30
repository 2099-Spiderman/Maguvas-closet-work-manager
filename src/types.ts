export type UserRole = 'Maguvas' | 'Swetha';

export type OrderStatus = 'assigned' | 'in_progress' | 'ready' | 'dispatched' | 'shipped' | 'received';

export type Priority = 'urgent' | 'high' | 'medium' | 'low';

export interface OrderComment {
  id: string;
  orderId: string;
  sender: UserRole;
  text: string;
  timestamp: string;
}

export interface Measurements {
  chest?: string;
  waist?: string;
  hip?: string;
  shoulder?: string;
  length?: string;
  sleeves?: string;
  armhole?: string;
  frontNeck?: string;
  backNeck?: string;
  bottomLength?: string;
  customNotes?: string;
  [key: string]: string | undefined;
}

export interface WorkOrder {
  id: string;
  orderNumber: string;
  customerName: string; // "who the dress is for"
  customerPhone?: string;
  title: string;
  category: string;
  description: string;
  customizations: string;
  measurements?: Measurements | string;
  price: number;
  advancePaid?: number;
  readyByDate: string; // YYYY-MM-DD
  readyByTime?: string;
  priority: Priority;
  images: string[];
  status: OrderStatus;
  assignedBy: 'Maguvas';
  assignedTo: 'Swetha';
  createdAt: string;
  updatedAt: string;
  receivedAt?: string;
  receivedNotes?: string;
  comments: OrderComment[];
}

export interface ChatMessage {
  id: string;
  sender: UserRole;
  text: string;
  timestamp: string;
  orderRefId?: string;
  orderRefTitle?: string;
}

export interface AppStats {
  totalActive: number;
  inProgress: number;
  ready: number;
  dispatchedOrShipped: number;
  completedHistory: number;
  totalRevenue: number;
  urgentCount: number;
}
