import React, { useState } from 'react';
import { WorkOrder, UserRole, OrderStatus, Priority } from '../types';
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
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface OrderDetailModalProps {
  isOpen: boolean;
  order: WorkOrder | null;
  currentUser: UserRole;
  onClose: () => void;
  onStatusChange: (id: string, status: OrderStatus) => Promise<void>;
  onPriorityChange?: (id: string, priority: Priority) => Promise<void>;
  onMarkReceived: (order: WorkOrder) => void;
  onEditOrder?: (order: WorkOrder) => void;
  onDeleteOrder?: (id: string) => void;
  onAddComment: (orderId: string, sender: UserRole, text: string) => Promise<void>;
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

  const isMaguvas = currentUser === 'Maguvas';
  const isSwetha = currentUser === 'Swetha';
  const priorityCfg = PRIORITY_CONFIG[order.priority] || PRIORITY_CONFIG.medium;
  const statusCfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.assigned;

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsSendingComment(true);
    try {
      await onAddComment(order.id, currentUser, commentText.trim());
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
              <h2 className="text-base sm:text-lg font-bold leading-tight">
                {order.title}
              </h2>
              <div className="flex items-center space-x-2 text-[10px] text-slate-400 mt-0.5">
                <span className="uppercase font-semibold tracking-wider text-slate-300">{order.category}</span>
                <span>•</span>
                <span>Assigned by {order.assignedBy} to {order.assignedTo}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {isMaguvas && onEditOrder && (
              <button
                onClick={() => {
                  onClose();
                  onEditOrder(order);
                }}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
                title="Edit Order Details"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Workflow Progression Stepper */}
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 overflow-x-auto">
          <div className="flex items-center justify-between min-w-[500px]">
            {stages.map((stage, idx) => {
              const cfg = STATUS_CONFIG[stage];
              const isCurrent = order.status === stage;
              const isPast = stages.indexOf(order.status) > idx;

              return (
                <button
                  key={stage}
                  onClick={() => handleStatusClick(stage)}
                  disabled={isUpdatingStatus}
                  className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    isCurrent
                      ? 'bg-blue-600 text-white shadow-xs font-bold'
                      : isPast
                      ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                      : 'bg-white text-slate-400 border border-slate-200 hover:text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{idx + 1}. {cfg.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Body: Two Columns */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          
          {/* Left Column: Order Specs, Measurements, Photos (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Customer Box */}
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Client:
                    </div>
                    <div className="text-sm font-bold text-slate-900">
                      {order.customerName}
                    </div>
                  </div>
                </div>

                {order.customerPhone && (
                  <div className="flex items-center text-xs font-medium text-slate-700 bg-white px-2.5 py-1 rounded border border-slate-200">
                    <Phone className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    <a href={`tel:${order.customerPhone}`} className="hover:underline">
                      {order.customerPhone}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Key Metrics: Priority, Ready By, Price */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Priority</span>
                <span className={`inline-flex items-center text-[10px] font-bold mt-1 px-1.5 py-0.5 rounded border ${priorityCfg.badge}`}>
                  <span className={`w-1.5 h-1.5 rounded-full mr-1 ${priorityCfg.dot}`} />
                  {priorityCfg.label}
                </span>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Ready By Date</span>
                <span className="text-xs font-bold text-slate-800 mt-1 block">
                  {formatFriendlyDate(order.readyByDate)}
                </span>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Price</span>
                <span className="text-xs font-bold text-blue-600 mt-0.5 block">
                  {formatCurrency(order.price)}
                </span>
                {order.advancePaid ? (
                  <span className="text-[9px] text-emerald-700 font-medium block">
                    Paid: {formatCurrency(order.advancePaid)}
                  </span>
                ) : null}
              </div>
            </div>

            {/* Customizations & Instructions */}
            {order.customizations && (
              <div className="bg-white p-3.5 rounded-lg border border-slate-200 space-y-1">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
                  <Sparkles className="w-3 h-3 mr-1 text-blue-600" />
                  Customizations & Specs
                </h4>
                <p className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {order.customizations}
                </p>
              </div>
            )}

            {/* Work Description */}
            {order.description && (
              <div className="bg-white p-3.5 rounded-lg border border-slate-200 space-y-1">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Description & Notes
                </h4>
                <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {order.description}
                </p>
              </div>
            )}

            {/* Measurement Chart */}
            {order.measurements && typeof order.measurements === 'object' && Object.keys(order.measurements).some(k => (order.measurements as any)[k]) && (
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
                  <Ruler className="w-3 h-3 mr-1 text-blue-600" />
                  Measurements Chart
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {Object.entries(order.measurements).map(([k, v]) => {
                    if (!v) return null;
                    const labels: Record<string, string> = {
                      chest: 'Chest / Bust',
                      waist: 'Waist',
                      hip: 'Hip',
                      shoulder: 'Shoulder',
                      length: 'Dress Length',
                      sleeves: 'Sleeves',
                      armhole: 'Armhole',
                      frontNeck: 'Front Neck',
                      backNeck: 'Back Neck',
                      customNotes: 'Fitting Notes',
                    };
                    return (
                      <div key={k} className="bg-white p-2 rounded border border-slate-200">
                        <span className="text-[9px] text-slate-400 font-bold block uppercase">
                          {labels[k] || k}
                        </span>
                        <span className="font-bold text-slate-800 text-xs">{v}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Reference Photos Gallery */}
            {order.images && order.images.length > 0 && (
              <div className="bg-white p-3.5 rounded-lg border border-slate-200 space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                  <span className="flex items-center">
                    <ImageIcon className="w-3 h-3 mr-1 text-blue-600" />
                    Reference Photos ({order.images.length})
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">Click to zoom</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {order.images.map((img, idx) => (
                    <div
                      key={idx}
                      onClick={() => onImageClick(img, `${order.customerName} - Reference #${idx + 1}`)}
                      className="relative group rounded-md overflow-hidden border border-slate-200 aspect-square bg-slate-100 cursor-pointer"
                    >
                      <img
                        src={img}
                        alt={`Reference ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                        <ZoomIn className="w-5 h-5" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Prominent "Mark as Received" Action for Maguvas */}
            {isMaguvas && (
              <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-emerald-900 flex items-center">
                    <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-600" />
                    Mark Received
                  </h4>
                  <p className="text-[10px] text-emerald-700 mt-0.5">
                    Save to archived history once dress is completed & delivered.
                  </p>
                </div>
                <button
                  id="btn-mark-received-modal"
                  onClick={handleReceiveCelebration}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs transition-all active:scale-95 shrink-0 ml-3"
                >
                  Receive Order
                </button>
              </div>
            )}
          </div>

          {/* Right Column: In-Card Q&A / Chat between Maguvas & Swetha (5 cols) */}
          <div className="lg:col-span-5 flex flex-col bg-slate-50 rounded-lg border border-slate-200 overflow-hidden h-[450px] lg:h-auto">
            <div className="px-3.5 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-700 flex items-center">
                <MessageSquare className="w-3 h-3 mr-1 text-blue-600" />
                Dress Questions & Notes
              </h4>
              <span className="text-[10px] text-slate-500 font-medium">
                {order.comments?.length || 0} note{order.comments?.length === 1 ? '' : 's'}
              </span>
            </div>

            {/* Comments Thread */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
              {(!order.comments || order.comments.length === 0) ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-400">
                  <MessageSquare className="w-7 h-7 mb-1 opacity-50 text-slate-400" />
                  <p className="text-xs font-bold text-slate-700">No questions yet</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 max-w-xs">
                    Questions, measurement notes and clarifications appear here.
                  </p>
                </div>
              ) : (
                order.comments.map((cmt) => {
                  const isMe = cmt.sender === currentUser;
                  return (
                    <div
                      key={cmt.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center space-x-1 text-[9px] text-slate-500 mb-0.5">
                        <span className="font-bold text-slate-700">{cmt.sender}</span>
                        <span>•</span>
                        <span>{new Date(cmt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div
                        className={`max-w-[85%] px-3 py-1.5 rounded-xl text-xs leading-relaxed ${
                          isMe
                            ? 'bg-blue-600 text-white rounded-tr-xs'
                            : 'bg-white text-slate-800 border border-slate-200 rounded-tl-xs shadow-2xs'
                        }`}
                      >
                        {cmt.text}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Comment Input Box */}
            <form onSubmit={handleSendComment} className="p-2.5 bg-white border-t border-slate-200 flex items-center space-x-2">
              <input
                type="text"
                placeholder={`Ask question as ${currentUser}...`}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:bg-white text-slate-800 outline-none"
              />
              <button
                type="submit"
                disabled={isSendingComment || !commentText.trim()}
                className="p-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50 transition-colors"
                title="Send Question"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div>
            Created on {new Date(order.createdAt).toLocaleDateString()}
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1 font-semibold text-slate-700 bg-slate-200 hover:bg-slate-300 rounded text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
