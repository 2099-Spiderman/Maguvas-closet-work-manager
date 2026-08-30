export type UserRoleType = 'owner' | 'tailor';
export type UserRole = string;

export interface UserProfile {
  id: string;
  username: string;
  name: string;
  role: UserRoleType; // 'owner' (Mother / Maguvas) or 'tailor' (Craftsman / Tailor seeking work)
  phone?: string;
  password?: string;
  pin?: string;
  specialities: string[]; // e.g. ['Bridal Blouses', 'Aari Embroidery', 'Lehengas']
  experienceYears?: number;
  bio?: string;
  avatarBg?: string;
  activeOrdersCount?: number;
  completedOrdersCount?: number;
  createdAt?: string;
}

export type OrderStatus = 'assigned' | 'in_progress' | 'ready' | 'dispatched' | 'shipped' | 'received';

export type Priority = 'urgent' | 'high' | 'medium' | 'low';

export interface OrderComment {
  id: string;
  orderId: string;
  sender: string;
  senderRole?: UserRoleType;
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
  assignedBy: string; // 'Maguvas'
  assignedTo: string; // Tailor's name, username or ID
  assignedToName?: string;
  assignedToSpecialities?: string[];
  createdAt: string;
  updatedAt: string;
  receivedAt?: string;
  receivedNotes?: string;
  rating?: number;
  comments: OrderComment[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRoleType;
  recipientId?: string; // Target tailor ID or 'Maguvas'
  recipientName?: string;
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

export const TAILOR_SPECIALITIES = [
  'Bridal Blouses',
  'Aari & Maggam Work',
  'Princess Cut Blouses',
  'Heavy Lehengas & Skirts',
  'Anarkalis & Floor Length Gowns',
  'Pattu Sarees & Pre-pleating',
  'Western Patterns & Dresses',
  'Salwar Suits & Kurtis',
  'Kids Designer Wear',
  'Hand Embroidery & Zari',
  'Express / Same-Day Alterations',
  'Pattern Master & Fitting Expert',
] as const;
