import React, { useState } from 'react';
import { WorkOrder, OrderStatus, Priority, UserProfile } from '../types';
import { OrderCard } from './OrderCard';
import {
  ClipboardList,
  Scissors,
  Sparkles,
  PackageCheck,
  Truck,
  Plus,
  Search,
  Filter,
  Flame,
  Clock,
  Inbox,
  PlusCircle,
  Users,
  ShieldCheck,
  User,
} from 'lucide-react';

interface KanbanBoardProps {
  orders: WorkOrder[];
  currentUser: UserProfile | null;
  tailors: UserProfile[];
  tailorFilter: string;
  onTailorFilterChange: (tailor: string) => void;
  onViewDetails: (order: WorkOrder) => void;
  onEditOrder?: (order: WorkOrder) => void;
  onDeleteOrder?: (id: string) => void;
  onStatusChange: (id: string, newStatus: OrderStatus) => void;
  onPriorityChange?: (id: string, newPriority: Priority) => void;
  onMarkReceived: (order: WorkOrder) => void;
  onOpenNewOrder: () => void;
  onImageClick: (imgUrl: string, title: string) => void;
}

const COLUMNS: { status: OrderStatus; label: string; countBadge: string; colBg: string }[] = [
  {
    status: 'assigned',
    label: 'Pending',
    countBadge: 'bg-slate-200 text-slate-700',
    colBg: 'bg-slate-100/60 border-slate-200',
  },
  {
    status: 'in_progress',
    label: 'Tailoring',
    countBadge: 'bg-blue-100 text-blue-700',
    colBg: 'bg-blue-50/40 border-blue-100',
  },
  {
    status: 'ready',
    label: 'Ready',
    countBadge: 'bg-emerald-100 text-emerald-700',
    colBg: 'bg-emerald-50/40 border-emerald-100',
  },
  {
    status: 'dispatched',
    label: 'Dispatched',
    countBadge: 'bg-indigo-100 text-indigo-700',
    colBg: 'bg-indigo-50/40 border-indigo-100',
  },
  {
    status: 'shipped',
    label: 'Shipped',
    countBadge: 'bg-cyan-100 text-cyan-700',
    colBg: 'bg-cyan-50/40 border-cyan-100',
  },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  orders,
  currentUser,
  tailors,
  tailorFilter,
  onTailorFilterChange,
  onViewDetails,
  onEditOrder,
  onDeleteOrder,
  onStatusChange,
  onPriorityChange,
  onMarkReceived,
  onOpenNewOrder,
  onImageClick,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [draggedOrderId, setDraggedOrderId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<OrderStatus | null>(null);

  const isOwner = currentUser?.role === 'owner';
  const onlyTailors = tailors.filter((t) => t.role === 'tailor');

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.assignedTo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customizations?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPriority =
      selectedPriority === 'all' || order.priority === selectedPriority;

    const matchesTailor =
      !isOwner || tailorFilter === 'all' || order.assignedTo === tailorFilter || order.assignedToName === tailorFilter;

    return matchesSearch && matchesPriority && matchesTailor;
  });

  // Drag & Drop Event Handlers
  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedOrderId(id);
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, colStatus: OrderStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== colStatus) {
      setDragOverColumn(colStatus);
    }
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, targetStatus: OrderStatus) => {
    e.preventDefault();
    setDragOverColumn(null);
    const orderId = e.dataTransfer.getData('text/plain') || draggedOrderId;
    if (orderId) {
      onStatusChange(orderId, targetStatus);
    }
    setDraggedOrderId(null);
  };

  // Metrics
  const urgentCount = filteredOrders.filter((o) => o.priority === 'urgent').length;
  const inProgressCount = filteredOrders.filter((o) => o.status === 'in_progress').length;
  const readyCount = filteredOrders.filter((o) => o.status === 'ready').length;

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-[1600px] mx-auto">
      
      {/* Worker Private Mode Notice */}
      {!isOwner && (
        <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-3 flex items-center justify-between shadow-2xs">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
              <Scissors className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-blue-950">
                {currentUser?.name}'s Private Workstation
              </h3>
              <p className="text-[10px] text-blue-700">
                You are viewing ONLY the dress orders assigned specifically to you by Mother (Maguvas).
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-1.5">
            {(currentUser?.specialities || []).slice(0, 2).map((s, idx) => (
              <span key={idx} className="hidden sm:inline text-[9px] bg-white text-blue-700 font-semibold px-2 py-0.5 rounded border border-blue-200">
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Command & Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 sm:p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            id="search-orders-input"
            type="text"
            placeholder="Search by client name, dress type, order #, tailor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-blue-500 outline-none text-slate-800"
          />
        </div>

        {/* Tailor Filter (Mother Only) & Priority Filter */}
        <div className="flex items-center flex-wrap gap-2">
          
          {/* Mother: Filter by specific Tailor */}
          {isOwner && onlyTailors.length > 0 && (
            <div className="flex items-center space-x-1.5">
              <span className="text-xs font-semibold text-slate-500 flex items-center">
                <Users className="w-3.5 h-3.5 mr-1 text-slate-400" />
                Tailor:
              </span>
              <select
                id="filter-tailor-select"
                value={tailorFilter}
                onChange={(e) => onTailorFilterChange(e.target.value)}
                className="text-xs font-semibold border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-800 focus:ring-1 focus:ring-blue-500 outline-none"
              >
                <option value="all">All Tailors ({orders.length})</option>
                {onlyTailors.map((t) => {
                  const tailorCount = orders.filter((o) => o.assignedTo === t.name || o.assignedToName === t.name).length;
                  return (
                    <option key={t.id} value={t.name}>
                      {t.name} ({tailorCount})
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {/* Priority Filter */}
          <div className="flex items-center space-x-1 text-xs font-semibold text-slate-500 mr-1">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Priority:</span>
          </div>
          <select
            id="filter-priority-select"
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:ring-1 focus:ring-blue-500 outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent Only</option>
            <option value="high">High</option>
            <option value="medium">Normal</option>
            <option value="low">Low</option>
          </select>

          {/* Quick Metrics Chips */}
          <div className="hidden lg:flex items-center space-x-1.5 ml-2 border-l border-slate-200 pl-3">
            {urgentCount > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 flex items-center">
                <Flame className="w-3 h-3 mr-0.5 text-rose-500" /> {urgentCount} Urgent
              </span>
            )}
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700">
              {inProgressCount} Tailoring
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700">
              {readyCount} Ready
            </span>
          </div>
        </div>
      </div>

      {/* Kanban Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3.5 items-start">
        {COLUMNS.map((col) => {
          const colOrders = filteredOrders.filter((o) => o.status === col.status);
          const isOver = dragOverColumn === col.status;

          return (
            <div
              key={col.status}
              onDragOver={(e) => handleDragOver(e, col.status)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.status)}
              className={`rounded-xl border flex flex-col min-h-[550px] transition-colors duration-150 ${col.colBg} ${
                isOver ? 'ring-2 ring-blue-500 bg-blue-50/70 border-blue-400' : ''
              }`}
            >
              {/* Column Header */}
              <div className="p-2.5 border-b border-slate-200/80 flex items-center justify-between bg-white/70 rounded-t-xl">
                <div className="flex items-center space-x-1.5">
                  <span className="font-bold text-xs text-slate-800 tracking-tight">
                    {col.label}
                  </span>
                </div>
                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${col.countBadge}`}>
                  {colOrders.length}
                </span>
              </div>

              {/* Column Cards Stream */}
              <div className="p-2 space-y-2.5 flex-1 overflow-y-auto max-h-[calc(100vh-250px)]">
                {colOrders.length === 0 ? (
                  <div className="h-32 border-2 border-dashed border-slate-200 rounded-lg flex flex-col items-center justify-center text-slate-400 text-center p-3">
                    <span className="text-[11px] font-medium text-slate-400">Empty Stage</span>
                    <span className="text-[9px] text-slate-400 mt-0.5">Drag orders here</span>
                  </div>
                ) : (
                  colOrders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      currentUser={currentUser}
                      onViewDetails={onViewDetails}
                      onEditOrder={onEditOrder}
                      onDeleteOrder={onDeleteOrder}
                      onStatusChange={onStatusChange}
                      onPriorityChange={onPriorityChange}
                      onMarkReceived={onMarkReceived}
                      onImageClick={onImageClick}
                      isDraggable={true}
                      onDragStart={handleDragStart}
                    />
                  ))
                )}
              </div>

              {/* Column Footer: Maguvas Quick Add on Assigned column */}
              {col.status === 'assigned' && isOwner && (
                <div className="p-2 border-t border-slate-200/80 bg-white/50 rounded-b-xl">
                  <button
                    onClick={onOpenNewOrder}
                    className="w-full py-1.5 px-2 text-xs font-semibold text-blue-600 hover:text-white hover:bg-blue-600 rounded-lg border border-blue-200 hover:border-blue-600 transition-all flex items-center justify-center space-x-1 shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Assign New Dress</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
