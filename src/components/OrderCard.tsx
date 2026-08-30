import React from 'react';
import { WorkOrder, OrderStatus, Priority, UserProfile } from '../types';
import {
  STATUS_CONFIG,
  PRIORITY_CONFIG,
  formatCurrency,
  formatFriendlyDate,
  getDeadlineUrgency,
} from '../utils/formatters';
import {
  Clock,
  User,
  MessageSquare,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  Image as ImageIcon,
  Edit2,
  Scissors,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface OrderCardProps {
  order: WorkOrder;
  currentUser: UserProfile | null;
  onViewDetails: (order: WorkOrder) => void;
  onEditOrder?: (order: WorkOrder) => void;
  onDeleteOrder?: (id: string) => void;
  onStatusChange: (id: string, newStatus: OrderStatus) => void;
  onPriorityChange?: (id: string, newPriority: Priority) => void;
  onMarkReceived: (order: WorkOrder) => void;
  onImageClick: (imgUrl: string, title: string) => void;
  isDraggable?: boolean;
  onDragStart?: (e: React.DragEvent, id: string) => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  currentUser,
  onViewDetails,
  onEditOrder,
  onStatusChange,
  onMarkReceived,
  onImageClick,
  isDraggable = true,
  onDragStart,
}) => {
  const isOwner = currentUser?.role === 'owner';
  const priorityCfg = PRIORITY_CONFIG[order.priority] || PRIORITY_CONFIG.medium;
  const urgency = getDeadlineUrgency(order.readyByDate);

  const urgencyBadge = {
    overdue: 'text-rose-600 bg-rose-50 border-rose-200 font-bold',
    today: 'text-amber-700 bg-amber-50 border-amber-200 font-bold',
    soon: 'text-orange-600 bg-orange-50 border-orange-200 font-medium',
    normal: 'text-slate-500 bg-slate-50 border-slate-200 font-medium',
  };

  const handleReceiveCelebration = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      confetti({
        particleCount: 70,
        spread: 55,
        origin: { y: 0.6 },
      });
    } catch (_) {}
    onMarkReceived(order);
  };

  return (
    <div
      id={`order-card-${order.id}`}
      draggable={isDraggable}
      onDragStart={(e) => onDragStart && onDragStart(e, order.id)}
      onClick={() => onViewDetails(order)}
      className={`bg-white rounded-lg p-3 shadow-xs border border-slate-200 ${priorityCfg.leftBorder} cursor-move hover:shadow-md transition-all group relative select-none flex flex-col space-y-2`}
    >
      {/* Top Row: Priority, Order #, and Price */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-1.5">
          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase border ${priorityCfg.badge}`}>
            {priorityCfg.label}
          </span>
          <span className="text-[10px] font-bold font-mono text-slate-400">
            {order.orderNumber}
          </span>
        </div>

        <div className="flex items-center space-x-1">
          {order.price > 0 && (
            <span className="text-[11px] font-bold text-blue-600">
              {formatCurrency(order.price)}
            </span>
          )}
          {isOwner && onEditOrder && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEditOrder(order);
              }}
              title="Edit Work Order"
              className="p-1 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded transition-colors opacity-0 group-hover:opacity-100"
            >
              <Edit2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Main Title & Client Details */}
      <div>
        <p className="text-xs font-bold text-slate-800 leading-snug group-hover:text-blue-600 transition-colors line-clamp-1">
          {order.title}
        </p>
        <p className="text-[10px] text-slate-500 mt-0.5 flex items-center">
          <span className="font-semibold text-slate-600 mr-1">Client:</span>
          <span className="font-bold text-slate-800 truncate">{order.customerName}</span>
        </p>
        
        {/* Assigned Tailor Specialist Tag */}
        <div className="flex items-center space-x-1.5 mt-1">
          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center">
            <Scissors className="w-2.5 h-2.5 mr-1 text-indigo-600" />
            To: {order.assignedTo || 'Swetha'}
          </span>
          <span className="text-[9px] text-slate-400 uppercase tracking-wide">
            {order.category}
          </span>
        </div>
      </div>

      {/* Image Thumbnail Preview if present */}
      {order.images && order.images.length > 0 ? (
        <div className="relative rounded-md overflow-hidden border border-slate-200 bg-slate-100 aspect-16/9 max-h-24">
          <img
            src={order.images[0]}
            alt={order.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {order.images.length > 1 && (
            <span className="absolute bottom-1 right-1 bg-slate-900/80 text-white text-[9px] font-bold px-1 rounded">
              +{order.images.length - 1}
            </span>
          )}
        </div>
      ) : null}

      {/* Customizations / Description Snippet */}
      {order.customizations ? (
        <div className="bg-slate-50 p-1.5 rounded border border-slate-200/80 text-[10px] text-slate-600 line-clamp-2">
          <span className="font-semibold text-slate-700">Spec: </span>
          {order.customizations}
        </div>
      ) : order.description ? (
        <p className="text-[10px] text-slate-500 line-clamp-2 italic">
          "{order.description}"
        </p>
      ) : null}

      {/* Footer Info: Due Date, Comments, Quick Actions */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
        <div className="flex items-center space-x-1 text-slate-400">
          <Clock className="w-3 h-3 shrink-0" />
          <span className={`truncate px-1 py-0.2 rounded ${urgencyBadge[urgency]}`}>
            {formatFriendlyDate(order.readyByDate)}
          </span>
        </div>

        <div className="flex items-center space-x-1.5">
          {order.comments && order.comments.length > 0 && (
            <span className="flex items-center space-x-0.5 text-slate-400 font-medium">
              <MessageSquare className="w-3 h-3" />
              <span>{order.comments.length}</span>
            </span>
          )}

          {isOwner && (order.status === 'shipped' || order.status === 'dispatched' || order.status === 'ready') ? (
            <button
              id={`btn-mark-received-${order.id}`}
              onClick={handleReceiveCelebration}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-0.5 rounded text-[9px] font-bold flex items-center space-x-0.5 transition-all shadow-2xs"
              title="Mark dress as received"
            >
              <CheckCircle2 className="w-3 h-3" />
              <span>Receive</span>
            </button>
          ) : !isOwner ? (
            <select
              value={order.status}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                e.stopPropagation();
                onStatusChange(order.id, e.target.value as OrderStatus);
              }}
              className="text-[9px] font-bold bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-slate-700 focus:ring-1 focus:ring-blue-500"
            >
              <option value="assigned">Pending</option>
              <option value="in_progress">Tailoring</option>
              <option value="ready">Ready</option>
              <option value="dispatched">Dispatched</option>
              <option value="shipped">Shipped</option>
            </select>
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
          )}
        </div>
      </div>
    </div>
  );
};
