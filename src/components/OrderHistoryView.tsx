import React, { useState } from 'react';
import { WorkOrder, UserProfile } from '../types';
import { formatCurrency, formatFriendlyDate } from '../utils/formatters';
import {
  History,
  Search,
  CheckCircle2,
  Calendar,
  IndianRupee,
  User,
  RotateCcw,
  Printer,
  FileText,
  Sparkles,
  ArrowUpDown,
  Download,
  Trash2,
  Scissors,
} from 'lucide-react';

interface OrderHistoryViewProps {
  historyOrders: WorkOrder[];
  currentUser: UserProfile | null;
  onRestoreOrder: (id: string) => Promise<void>;
  onDeleteHistoryOrder?: (id: string) => Promise<void>;
  onViewDetails: (order: WorkOrder) => void;
  onImageClick: (imgUrl: string, title: string) => void;
}

export const OrderHistoryView: React.FC<OrderHistoryViewProps> = ({
  historyOrders,
  currentUser,
  onRestoreOrder,
  onDeleteHistoryOrder,
  onViewDetails,
  onImageClick,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState<WorkOrder | null>(null);

  const isOwner = currentUser?.role === 'owner';

  // Filter history
  const filteredHistory = historyOrders.filter((order) => {
    return (
      order.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.assignedTo?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Calculate totals
  const totalRevenue = historyOrders.reduce((sum, o) => sum + (Number(o.price) || 0), 0);
  const totalAdvance = historyOrders.reduce((sum, o) => sum + (Number(o.advancePaid) || 0), 0);

  const handlePrintInvoice = (order: WorkOrder) => {
    setSelectedOrderForInvoice(order);
  };

  return (
    <div className="max-w-[1600px] mx-auto p-4 sm:p-6 space-y-4">
      
      {/* Top Banner: Metrics & Revenue */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
              Archived & Completed Work Orders
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isOwner
              ? 'Official archive of completed dresses received across all specialists.'
              : `Archive of dresses completed and received for ${currentUser?.name}.`}
          </p>
        </div>

        {/* Revenue & Volume Stats */}
        <div className="flex items-center space-x-3">
          <div className="bg-slate-50 px-3.5 py-1.5 rounded-lg border border-slate-200 text-right">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Completed</span>
            <span className="text-sm font-bold text-slate-900">{historyOrders.length} Dresses</span>
          </div>

          <div className="bg-emerald-50 px-3.5 py-1.5 rounded-lg border border-emerald-200 text-right">
            <span className="text-[10px] uppercase font-bold text-emerald-800 block">Total Earnings</span>
            <span className="text-sm font-bold text-emerald-900">{formatCurrency(totalRevenue)}</span>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            id="search-history-input"
            type="text"
            placeholder="Search completed orders by customer, dress, tailor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-blue-500 outline-none text-slate-800"
          />
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredHistory.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <History className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="text-sm font-bold text-slate-700">No completed orders found</p>
            <p className="text-xs text-slate-400 mt-1">
              When dresses reach "Shipped" status and Mother marks them as received, they appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Dress Item</th>
                  <th className="py-3 px-4">Tailor Specialist</th>
                  <th className="py-3 px-4">Received Date</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    onClick={() => onViewDetails(order)}
                  >
                    <td className="py-3 px-4 font-mono font-bold text-blue-600">
                      {order.orderNumber}
                    </td>

                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {order.customerName}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800">{order.title}</div>
                      <div className="text-[10px] text-slate-400">{order.category}</div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 inline-flex items-center">
                        <Scissors className="w-2.5 h-2.5 mr-1" />
                        {order.assignedTo || 'Swetha'}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-slate-600">
                      {formatFriendlyDate(order.receivedDate || order.updatedAt || order.createdAt)}
                    </td>

                    <td className="py-3 px-4 text-right font-bold text-slate-900">
                      {formatCurrency(order.price)}
                    </td>

                    <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center space-x-1.5">
                        <button
                          onClick={() => handlePrintInvoice(order)}
                          title="Generate Slip / Bill"
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded transition-colors"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>

                        {isOwner && (
                          <button
                            onClick={() => onRestoreOrder(order.id)}
                            title="Restore back to Active Board"
                            className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 rounded transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Printable Receipt / Order Slip Modal */}
      {selectedOrderForInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Maguvas Atelier - Delivery Receipt</h3>
                <p className="text-[10px] text-slate-400">Order Ref: {selectedOrderForInvoice.orderNumber}</p>
              </div>
              <button
                onClick={() => setSelectedOrderForInvoice(null)}
                className="text-slate-400 hover:text-slate-700 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Customer:</span>
                <span className="font-bold text-slate-900">{selectedOrderForInvoice.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Item:</span>
                <span className="font-bold text-slate-900">{selectedOrderForInvoice.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tailor Specialist:</span>
                <span className="font-bold text-indigo-700">{selectedOrderForInvoice.assignedTo || 'Swetha'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Price:</span>
                <span className="font-bold text-slate-900">{formatCurrency(selectedOrderForInvoice.price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Advance Paid:</span>
                <span className="font-bold text-emerald-700">{formatCurrency(selectedOrderForInvoice.advancePaid || 0)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold">
                <span>Balance Collected:</span>
                <span className="text-blue-600">
                  {formatCurrency(Math.max(selectedOrderForInvoice.price - (selectedOrderForInvoice.advancePaid || 0), 0))}
                </span>
              </div>
            </div>

            <div className="pt-2 flex justify-end space-x-2">
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center space-x-1"
              >
                <Printer className="w-3 h-3" />
                <span>Print Bill</span>
              </button>
              <button
                onClick={() => setSelectedOrderForInvoice(null)}
                className="px-3 py-1.5 bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
