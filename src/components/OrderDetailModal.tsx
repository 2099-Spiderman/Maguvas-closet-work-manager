import React, { useState } from 'react';
import { WorkOrder, OrderStatus, Priority, UserProfile } from '../types';
import {
  STATUS_CONFIG,
  PRIORITY_CONFIG,
  formatCurrency,
  formatFriendlyDate,
} from '../utils/formatters';
import {
  X,
  User,
  Phone,
  Calendar,
  IndianRupee,
  Clock,
  Send,
  Sparkles,
  CheckCircle2,
  Image as ImageIcon,
  Edit2,
  Trash2,
  Scissors,
  Truck,
  PackageCheck,
  ClipboardList,
  MessageSquare,
  Ruler,
  AlertTriangle,
  ZoomIn,
  CornerDownRight,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface OrderDetailModalProps {
  isOpen: boolean;
  order: WorkOrder | null;
  currentUser: UserProfile | null;
  onClose: () => void;
  onStatusChange: (id: string, status: OrderStatus) => Promise<void>;
  onPriorityChange?: (id: string, priority: Priority) => Promise<void>;
  onMarkReceived: (order: WorkOrder) => void;
  onEditOrder?: (order: WorkOrder) => void;
  onDeleteOrder?: (id: string) => void;
  onAddComment: (orderId: string, sender: string, text: string, senderRole?: string) => Promise<void>;
  onImageClick: (imgUrl: string, title: string) => void;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  isOpen,
  order,
  currentUser,
  onClose,
  onStatusChange,
  onPriorityChange,
  onMarkReceived,
  onEditOrder,
  onDeleteOrder,
  onAddComment,
  onImageClick,
}) => {
  const [commentText, setCommentText] = useState('');
  const [isSendingComment, setIsSendingComment] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  if (!isOpen || !order) return null;

  const isOwner = currentUser?.role === 'owner';
  const priorityCfg = PRIORITY_CONFIG[order.priority] || PRIORITY_CONFIG.medium;
  const statusCfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.assigned;

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsSendingComment(true);
    try {
      await onAddComment(
        order.id,
        currentUser?.name || 'Studio User',
        commentText.trim(),
        currentUser?.role || 'tailor'
      );
      setCommentText('');
    } catch (err) {
      console.error('Error adding comment:', err);
    } finally {
      setIsSendingComment(false);
    }
  };

  const handleStatusClick = async (newStatus: OrderStatus) => {
    setIsUpdatingStatus(true);
    try {
      await onStatusChange(order.id, newStatus);
    } catch (err) {
      console.error('Failed to change status:', err);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleReceiveCelebration = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (_) {}
    onMarkReceived(order);
    onClose();
  };

  const stages: OrderStatus[] = ['assigned', 'in_progress', 'ready', 'dispatched', 'shipped'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto">
        
        {/* Header Bar */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <span className="font-mono text-xs font-bold bg-slate-800 text-blue-400 px-2.5 py-1 rounded border border-slate-700">
              {order.orderNumber}
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white leading-tight">
                {order.title}
              </h2>
              <div className="flex items-center space-x-2 mt-0.5">
                <span className="text-[10px] text-slate-300">
                  Client: <strong className="text-white">{order.customerName}</strong>
                </span>
                <span className="text-[10px] text-slate-500">•</span>
                <span className="text-[10px] text-indigo-300 flex items-center">
                  <Scissors className="w-2.5 h-2.5 mr-0.5" />
                  Assigned to: <strong className="text-indigo-200 ml-1">{order.assignedTo || 'Swetha'}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {isOwner && onEditOrder && (
              <button
                onClick={() => onEditOrder(order)}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition-colors"
                title="Edit Order"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}

            {isOwner && onDeleteOrder && (
              <button
                onClick={() => onDeleteOrder(order.id)}
                className="p-1.5 text-rose-300 hover:text-rose-100 hover:bg-rose-900/40 rounded transition-colors"
                title="Delete Order"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Stepper Progression Bar */}
        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold text-slate-500">
              Production Workflow Stage:
            </span>
            <div className="flex items-center space-x-2">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusCfg.badge}`}>
                Current: {statusCfg.label}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {stages.map((stg) => {
              const isCurrent = order.status === stg;
              const isPast = stages.indexOf(order.status) > stages.indexOf(stg);
              const cfg = STATUS_CONFIG[stg];

              return (
                <button
                  key={stg}
                  type="button"
                  disabled={isUpdatingStatus}
                  onClick={() => handleStatusClick(stg)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center border ${
                    isCurrent
                      ? `${cfg.badge} ring-1 shadow-2xs`
                      : isPast
                      ? 'bg-slate-200 text-slate-700 border-slate-300'
                      : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-100 hover:text-slate-700'
                  }`}
                >
                  <span className="truncate w-full text-center">{cfg.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Main Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          
          {/* Main Info Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
            <div>
              <span className="text-[10px] font-semibold text-slate-500 block">Ready-By Deadline</span>
              <span className="font-bold text-slate-800 flex items-center mt-0.5">
                <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                {formatFriendlyDate(order.readyByDate)}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-semibold text-slate-500 block">Pricing & Advance</span>
              <span className="font-bold text-slate-800 flex items-center mt-0.5">
                <IndianRupee className="w-3.5 h-3.5 mr-0.5 text-slate-400" />
                {formatCurrency(order.price)}
                {order.advancePaid ? (
                  <span className="text-[10px] font-normal text-slate-500 ml-1">
                    (Adv: ₹{order.advancePaid})
                  </span>
                ) : null}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-semibold text-slate-500 block">Priority</span>
              <span className={`inline-block font-bold text-[10px] uppercase px-1.5 py-0.2 rounded mt-0.5 border ${priorityCfg.badge}`}>
                {priorityCfg.label}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-semibold text-slate-500 block">Assigned Tailor</span>
              <span className="font-bold text-indigo-700 flex items-center mt-0.5">
                <Scissors className="w-3.5 h-3.5 mr-1 text-indigo-600" />
                {order.assignedTo || 'Swetha'}
              </span>
            </div>
          </div>

          {/* Specifications & Customization Notes */}
          <div className="space-y-3">
            {order.customizations && (
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <h4 className="text-[10px] uppercase font-bold text-slate-500 mb-1 flex items-center">
                  <Scissors className="w-3.5 h-3.5 mr-1 text-blue-600" />
                  Customization & Pattern Specs
                </h4>
                <p className="text-xs text-slate-800 font-medium whitespace-pre-wrap leading-relaxed">
                  {order.customizations}
                </p>
              </div>
            )}

            {order.description && (
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <h4 className="text-[10px] uppercase font-bold text-slate-500 mb-1 flex items-center">
                  <ClipboardList className="w-3.5 h-3.5 mr-1 text-blue-600" />
                  Fabric & Material Instructions
                </h4>
                <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {order.description}
                </p>
              </div>
            )}
          </div>

          {/* Measurements Slip if present */}
          {order.measurements && typeof order.measurements === 'object' && Object.keys(order.measurements).length > 0 && (
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <h4 className="text-[10px] uppercase font-bold text-slate-500 mb-2 flex items-center">
                <Ruler className="w-3.5 h-3.5 mr-1 text-blue-600" />
                Tailoring Measurements Slip
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {Object.entries(order.measurements).map(([key, val]) => {
                  if (!val || key === 'customNotes') return null;
                  const labels: Record<string, string> = {
                    chest: 'Chest/Bust',
                    waist: 'Waist',
                    hip: 'Hip',
                    shoulder: 'Shoulder',
                    length: 'Dress Length',
                    sleeves: 'Sleeve Length',
                    armhole: 'Armhole',
                    frontNeck: 'Front Neck',
                    backNeck: 'Back Neck',
                    bottomLength: 'Bottom Length',
                  };
                  return (
                    <div key={key} className="bg-white p-2 rounded border border-slate-200">
                      <span className="text-[10px] font-semibold text-slate-500 block">{labels[key] || key}</span>
                      <span className="font-bold text-slate-900">{val} in</span>
                    </div>
                  );
                })}
              </div>
              {order.measurements.customNotes && (
                <div className="mt-2 text-xs bg-white p-2 rounded border border-slate-200 text-slate-700">
                  <span className="font-semibold text-slate-900">Notes: </span>
                  {order.measurements.customNotes}
                </div>
              )}
            </div>
          )}

          {/* Design Reference Photos */}
          {order.images && order.images.length > 0 && (
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <h4 className="text-[10px] uppercase font-bold text-slate-500 mb-2 flex items-center">
                <ImageIcon className="w-3.5 h-3.5 mr-1 text-blue-600" />
                Attached Reference Images ({order.images.length})
              </h4>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {order.images.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => onImageClick(img, `${order.title} - Image #${idx + 1}`)}
                    className="relative group rounded-lg overflow-hidden border border-slate-200 aspect-square cursor-pointer shadow-2xs hover:shadow-md transition-all bg-white"
                  >
                    <img
                      src={img}
                      alt={`Ref ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                      <ZoomIn className="w-5 h-5" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Card Direct Conversation Stream */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-3">
            <h4 className="text-[10px] uppercase font-bold text-slate-500 flex items-center">
              <MessageSquare className="w-3.5 h-3.5 mr-1 text-blue-600" />
              Order Comments & Stitching Questions ({order.comments?.length || 0})
            </h4>

            {/* Message Thread */}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {!order.comments || order.comments.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No notes added on this dress yet.</p>
              ) : (
                order.comments.map((cmt) => (
                  <div key={cmt.id} className="bg-white p-2.5 rounded-lg border border-slate-200 text-xs">
                    <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                      <span className="font-bold text-slate-800">{cmt.sender}</span>
                      <span>{formatFriendlyDate(cmt.timestamp)}</span>
                    </div>
                    <p className="text-slate-700 whitespace-pre-wrap">{cmt.text}</p>
                  </div>
                ))
              )}
            </div>

            {/* Comment Form */}
            <form onSubmit={handleSendComment} className="flex items-center space-x-2 pt-2 border-t border-slate-200">
              <input
                type="text"
                placeholder={`Type a note or question as ${currentUser?.name || 'User'}...`}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:ring-1 focus:ring-blue-500 outline-none"
              />
              <button
                type="submit"
                disabled={isSendingComment || !commentText.trim()}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-2xs transition-all disabled:opacity-50 flex items-center space-x-1"
              >
                <Send className="w-3 h-3" />
                <span>Send</span>
              </button>
            </form>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            {isOwner && (
              <button
                id="btn-mark-received-modal"
                onClick={handleReceiveCelebration}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-2xs transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Received by Maguvas</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded-lg transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
