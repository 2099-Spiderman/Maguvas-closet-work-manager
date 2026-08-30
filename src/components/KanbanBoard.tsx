import React, { useState } from 'react';
import { WorkOrder, UserRole, OrderStatus, Priority } from '../types';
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
} from 'lucide-react';

interface KanbanBoardProps {
  orders: WorkOrder[];
  currentUser: UserRole;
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

  const isMaguvas = currentUser === 'Maguvas';

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customizations?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPriority =
      selectedPriority === 'all' || order.priority === selectedPriority;

    return matchesSearch && matchesPriority;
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
  const urgentCount = orders.filter((o) => o.priority === 'urgent').length;
  const readyCount = orders.filter((o) => o.status === 'ready').length;
  const inProgressCount = orders.filter((o) => o.status === 'in_progress').length;
  const dispatchedCount = orders.filter((o) => o.status === 'dispatched' || o.status === 'shipped').length;

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-[1600px] mx-auto">
      
      {/* High Density Command Bar & Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 sm:p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            id="search-orders-input"
            type="text"
            placeholder="Search by client name, dress type, order #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-blue-500 outline-none text-slate-800"
          />
        </div>

        {/* Priority Filter & Quick Metrics */}
        <div className="flex items-center flex-wrap gap-2">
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
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700">
              {dispatchedCount} Dispatched/Shipped
            </span>
          </div>
        </div>
      </div>

      {/* Kanban Pipeline Columns */}
      {orders.length === 0 ? (
        <div className="bg-white rounded-xl border-2 border-dashed border-slate-200 p-10 text-center max-w-lg mx-auto my-8 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
            <Inbox className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-800">
              No Active Work Orders
            </h3>
            <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto">
              {isMaguvas
                ? 'Your production board is clear! Click "+ New Work Order" to assign your first dress to Swetha.'
                : 'No work orders currently assigned. New work orders posted by Maguvas will arrive here in real-time.'}
            </p>
          </div>

          {isMaguvas && (
            <button
              id="empty-state-create-work"
              onClick={onOpenNewOrder}
              className="inline-flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-xs transition-all"
            >
              <PlusCircle className="w-4 h-4 text-blue-100" />
              <span>+ Create First Order</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 items-start">
          {COLUMNS.map((col) => {
            const colOrders = filteredOrders.filter((o) => o.status === col.status);
            const isTarget = dragOverColumn === col.status;

            return (
              <div
                key={col.status}
                onDragOver={(e) => handleDragOver(e, col.status)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.status)}
                className="flex flex-col"
              >
                {/* High Density Column Header */}
                <div className="flex items-center justify-between mb-2 px-1">
                  <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    {col.label}
                  </h4>
                  <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${col.countBadge}`}>
                    {colOrders.length}
                  </span>
                </div>

                {/* Cards Container */}
                <div
                  className={`flex-1 rounded-xl border p-2 space-y-2.5 transition-all min-h-[480px] max-h-[calc(100vh-220px)] overflow-y-auto ${col.colBg} ${
                    isTarget
                      ? 'border-blue-500 ring-2 ring-blue-300 ring-offset-1 bg-blue-50/60'
                      : ''
                  }`}
                >
                  {colOrders.length === 0 ? (
                    <div className="h-28 border-2 border-dashed border-slate-200/80 rounded-lg flex items-center justify-center text-center p-3 text-slate-400">
                      <p className="text-[10px] font-medium">Drag items here</p>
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
                        onDragStart={handleDragStart}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
