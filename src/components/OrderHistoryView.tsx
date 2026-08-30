import React, { useState } from 'react';
import { WorkOrder, UserRole } from '../types';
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
} from 'lucide-react';

interface OrderHistoryViewProps {
  historyOrders: WorkOrder[];
  currentUser: UserRole;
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

  const isMaguvas = currentUser === 'Maguvas';

  // Filter history
  const filteredHistory = historyOrders.filter((order) => {
    return (
      order.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.category?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Calculate totals
  const totalRevenue = historyOrders.reduce((sum, o) => sum + (Number(o.price) || 0), 0);
  const totalAdvance = historyOrders.reduce((sum, o) => sum + (Number(o.advancePaid) || 0), 0);
  const totalBalance = Math.max(totalRevenue - totalAdvance, 0);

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
            Official archive of dresses received by Maguvas from Swetha.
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
            placeholder="Search history by client name, order #, dress type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-blue-500 outline-none text-slate-800"
          />
        </div>
        <div className="text-xs font-semibold text-slate-500">
          Showing {filteredHistory.length} of {historyOrders.length} archived orders
        </div>
      </div>

      {/* Empty State / List */}
      {historyOrders.length === 0 ? (
        <div className="bg-white rounded-xl border-2 border-dashed border-slate-200 p-10 text-center max-w-md mx-auto my-8 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
            <History className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-base text-slate-800">
            No Completed Orders in Archive
          </h3>
          <p className="text-slate-500 text-xs leading-relaxed">
            When Swetha finishes a dress and ships it, Maguvas can click <strong>"Receive"</strong> to save the order here.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-4">Order #</th>
                  <th className="py-2.5 px-4">Client</th>
                  <th className="py-2.5 px-4">Dress Title & Spec</th>
                  <th className="py-2.5 px-4">Price</th>
                  <th className="py-2.5 px-4">Received Date</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    {/* Order # */}
                    <td className="py-3 px-4 font-mono font-bold text-slate-500 text-xs">
                      {order.orderNumber}
                    </td>

                    {/* Customer */}
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[10px]">
                          {order.customerName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">
                            {order.customerName}
                          </div>
                          {order.customerPhone && (
                            <div className="text-[10px] text-slate-400">
                              {order.customerPhone}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Dress details */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800">
                        {order.title}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {order.category}
                      </div>
                      {order.customizations && (
                        <div className="text-[10px] text-slate-400 line-clamp-1 italic mt-0.5">
                          {order.customizations}
                        </div>
                      )}
                    </td>

                    {/* Price */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-blue-600">
                        {formatCurrency(order.price)}
                      </div>
                      {order.advancePaid ? (
                        <div className="text-[10px] text-emerald-700 font-medium">
                          Adv: {formatCurrency(order.advancePaid)}
                        </div>
                      ) : null}
                    </td>

                    {/* Received Date */}
                    <td className="py-3 px-4 text-slate-600">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                        <span className="font-medium">
                          {order.receivedAt
                            ? new Date(order.receivedAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : 'Completed'}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right space-x-1">
                      <button
                        onClick={() => handlePrintInvoice(order)}
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                        title="View Receipt"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => onViewDetails(order)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Search className="w-3.5 h-3.5" />
                      </button>

                      {isMaguvas && (
                        <button
                          onClick={() => onRestoreOrder(order.id)}
                          className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Restore back to active work board"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Receipt / Invoice Modal */}
      {selectedOrderForInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                  M
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-800">
                    Maguvas Atelier
                  </h3>
                  <p className="text-[10px] text-slate-400">Official Work Receipt</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrderForInvoice(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Receipt No:</span>
                <span className="font-mono font-bold text-slate-800">{selectedOrderForInvoice.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Client Name:</span>
                <span className="font-bold text-slate-900">{selectedOrderForInvoice.customerName}</span>
              </div>
              {selectedOrderForInvoice.customerPhone && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Contact:</span>
                  <span className="text-slate-800">{selectedOrderForInvoice.customerPhone}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Dress / Item:</span>
                <span className="font-semibold text-slate-900">{selectedOrderForInvoice.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Category:</span>
                <span className="text-slate-800">{selectedOrderForInvoice.category}</span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-sm">
                <span>Total Stitching Charge:</span>
                <span className="text-blue-600">{formatCurrency(selectedOrderForInvoice.price)}</span>
              </div>
              {selectedOrderForInvoice.advancePaid ? (
                <div className="flex justify-between text-emerald-800 font-semibold">
                  <span>Advance Received:</span>
                  <span>{formatCurrency(selectedOrderForInvoice.advancePaid)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-slate-600">
                <span>Status:</span>
                <span className="font-bold text-emerald-700">Delivered & Received ✓</span>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2">
              <button
                onClick={() => window.print()}
                className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-lg flex items-center space-x-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>
              <button
                onClick={() => setSelectedOrderForInvoice(null)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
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
