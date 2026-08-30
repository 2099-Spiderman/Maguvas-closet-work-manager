import { Priority, OrderStatus } from '../types';

export const CATEGORIES = [
  'Blouse / Saree Blouse',
  'Bridal Lehenga & Blouse',
  'Designer Kurti',
  'Anarkali / Gown',
  'Salwar Suit / Punjabi Dress',
  'Saree Kuchu / Tassels & Fall',
  'Western / Indo-Western',
  'Kids Ethnic Wear',
  'Alteration & Fitting',
  'Custom Embroidery Work',
  'Other Custom Dress',
];

export const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; bg: string; text: string; border: string; badge: string; icon: string; description: string }
> = {
  assigned: {
    label: 'Pending',
    bg: 'bg-slate-100',
    text: 'text-slate-800',
    border: 'border-slate-300',
    badge: 'bg-slate-100 text-slate-800 border-slate-300',
    icon: 'ClipboardList',
    description: 'New work posted by Maguvas, waiting to start',
  },
  in_progress: {
    label: 'Tailoring',
    bg: 'bg-blue-50',
    text: 'text-blue-800',
    border: 'border-blue-200',
    badge: 'bg-blue-50 text-blue-800 border-blue-200',
    icon: 'Scissors',
    description: 'Specialist is actively cutting, stitching or tailoring',
  },
  ready: {
    label: 'Ready',
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: 'Sparkles',
    description: 'Stitching & quality check complete, ready for dispatch',
  },
  dispatched: {
    label: 'Dispatched',
    bg: 'bg-indigo-50',
    text: 'text-indigo-800',
    border: 'border-indigo-200',
    badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    icon: 'PackageCheck',
    description: 'Packed and dispatched for delivery',
  },
  shipped: {
    label: 'Shipped',
    bg: 'bg-cyan-50',
    text: 'text-cyan-800',
    border: 'border-cyan-200',
    badge: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    icon: 'Truck',
    description: 'En route / Shipped, ready for Maguvas to receive',
  },
  received: {
    label: 'Received',
    bg: 'bg-emerald-100',
    text: 'text-emerald-900',
    border: 'border-emerald-300',
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    icon: 'CheckCircle2',
    description: 'Received by Maguvas & saved in Order History',
  },
};

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; bg: string; text: string; badge: string; dot: string; leftBorder: string }
> = {
  urgent: {
    label: 'Urgent',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    badge: 'bg-amber-100 text-amber-800 border-amber-300',
    dot: 'bg-rose-600',
    leftBorder: 'border-l-4 border-amber-500',
  },
  high: {
    label: 'High',
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    badge: 'bg-orange-100 text-orange-800 border-orange-200',
    dot: 'bg-orange-500',
    leftBorder: 'border-l-4 border-orange-500',
  },
  medium: {
    label: 'Normal',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    dot: 'bg-blue-500',
    leftBorder: 'border-l-4 border-blue-500',
  },
  low: {
    label: 'Low',
    bg: 'bg-slate-50',
    text: 'text-slate-600',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
    leftBorder: 'border-l-4 border-slate-300',
  },
};

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatFriendlyDate(dateString?: string): string {
  if (!dateString) return 'No deadline set';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const target = new Date(date);
    target.setHours(0, 0, 0, 0);

    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays === -1) return 'Yesterday (Overdue)';
    if (diffDays < -1) return `${Math.abs(diffDays)} days ago (Overdue)`;
    if (diffDays > 1 && diffDays <= 6) return `In ${diffDays} days`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
    });
  } catch {
    return dateString;
  }
}

export function getDeadlineUrgency(
  readyByDate?: string
): 'overdue' | 'today' | 'soon' | 'normal' {
  if (!readyByDate) return 'normal';
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const target = new Date(readyByDate);
  target.setHours(0, 0, 0, 0);

  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'overdue';
  if (diffDays === 0) return 'today';
  if (diffDays <= 2) return 'soon';
  return 'normal';
}
