import React from 'react';
import { UserRole } from '../types';
import { 
  PlusCircle, 
  History, 
  LayoutGrid, 
  MessageSquare, 
  RefreshCw, 
  ShieldCheck,
  Scissors,
  CheckCircle2,
  Sparkles,
  ArrowRightLeft
} from 'lucide-react';

interface HeaderProps {
  currentUser: UserRole;
  onSwitchUser: () => void;
  activeTab: 'board' | 'history' | 'chat';
  onTabChange: (tab: 'board' | 'history' | 'chat') => void;
  onOpenNewOrder: () => void;
  activeOrdersCount: number;
  unreadCount?: number;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onSwitchUser,
  activeTab,
  onTabChange,
  onOpenNewOrder,
  activeOrdersCount,
  unreadCount = 0,
  onRefresh,
  isRefreshing = false,
}) => {
  const isMaguvas = currentUser === 'Maguvas';

  return (
    <>
      {/* Top Header Command Bar */}
      <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <div className="flex items-center space-x-3 sm:space-x-4">
          <div className="md:hidden flex items-center space-x-2">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm text-white ${isMaguvas ? 'bg-amber-500' : 'bg-pink-500'}`}>
              {isMaguvas ? 'M' : 'S'}
            </div>
            <span className="font-bold text-slate-800 text-sm">Maguvas Atelier</span>
          </div>

          <div className="hidden md:flex items-center space-x-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
              Command Center
            </h2>
            <div className="flex items-center bg-slate-100 rounded-full px-3 py-1 border border-slate-200/60">
              <span className="text-[10px] font-bold text-slate-500 uppercase mr-1.5">Status:</span>
              <span className="text-[10px] font-bold text-blue-600 uppercase flex items-center">
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mr-1 animate-pulse" />
                Active Production
              </span>
            </div>
          </div>
        </div>

        {/* Action Tools */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <button
            id="btn-refresh-state"
            onClick={onRefresh}
            title="Refresh studio state"
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
          </button>

          {/* New Work Order Action Button */}
          {isMaguvas && (
            <button
              id="btn-create-work-order"
              onClick={onOpenNewOrder}
              className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold shadow-xs flex items-center space-x-1.5 transition-all"
            >
              <PlusCircle className="w-4 h-4 text-blue-100" />
              <span>+ New Work Order</span>
            </button>
          )}

          {/* Quick Persona Switcher in Top Bar */}
          <button
            id="user-profile-badge"
            onClick={onSwitchUser}
            className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-all"
            title="Switch User Role"
          >
            <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs text-white ${isMaguvas ? 'bg-amber-500' : 'bg-pink-500'}`}>
              {isMaguvas ? 'M' : 'S'}
            </div>
            <div className="text-left hidden sm:block">
              <span className="text-xs font-bold text-slate-800 block leading-tight">{currentUser}</span>
            </div>
            <ArrowRightLeft className="w-3 h-3 text-slate-400" />
          </button>
        </div>
      </header>

      {/* Mobile Navigation Tabs */}
      <div className="flex md:hidden bg-slate-900 text-slate-300 px-3 py-2 justify-around border-b border-slate-800 text-xs">
        <button
          onClick={() => onTabChange('board')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium ${
            activeTab === 'board' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>Orders ({activeOrdersCount})</span>
        </button>

        <button
          onClick={() => onTabChange('history')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium ${
            activeTab === 'history' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>History</span>
        </button>

        <button
          onClick={() => onTabChange('chat')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium relative ${
            activeTab === 'chat' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Chat</span>
        </button>
      </div>
    </>
  );
};
