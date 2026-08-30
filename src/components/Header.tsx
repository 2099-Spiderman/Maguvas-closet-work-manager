import React from 'react';
import { UserProfile } from '../types';
import {
  PlusCircle,
  History,
  LayoutGrid,
  MessageSquare,
  RefreshCw,
  Scissors,
  Users,
  LogOut,
  ArrowRightLeft,
  Crown,
  User,
} from 'lucide-react';

interface HeaderProps {
  currentUser: UserProfile | null;
  onOpenAuthModal: () => void;
  onLogout: () => void;
  activeTab: 'board' | 'history' | 'chat';
  onTabChange: (tab: 'board' | 'history' | 'chat') => void;
  onOpenNewOrder: () => void;
  onOpenTailorsDirectory: () => void;
  activeOrdersCount: number;
  tailorsCount: number;
  unreadCount?: number;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onOpenAuthModal,
  onLogout,
  activeTab,
  onTabChange,
  onOpenNewOrder,
  onOpenTailorsDirectory,
  activeOrdersCount,
  tailorsCount,
  unreadCount = 0,
  onRefresh,
  isRefreshing = false,
}) => {
  const isOwner = currentUser?.role === 'owner';

  return (
    <>
      {/* Top Command Bar */}
      <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <div className="flex items-center space-x-3 sm:space-x-4">
          
          {/* Logo / Studio Name */}
          <div className="flex items-center space-x-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm text-white shadow-xs ${
              isOwner ? 'bg-amber-600' : currentUser?.avatarBg || 'bg-blue-600'
            }`}>
              {isOwner ? <Crown className="w-4 h-4 text-amber-100" /> : <Scissors className="w-4 h-4 text-white" />}
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-bold text-slate-800 text-sm tracking-tight">Maguvas Atelier</span>
                {isOwner ? (
                  <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-300">
                    Owner (Mother)
                  </span>
                ) : (
                  <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 border border-blue-200">
                    Craft Specialist
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 leading-none">
                {isOwner ? 'Master Work Assigner' : `@${currentUser?.username || currentUser?.name.toLowerCase()} • Private Queue`}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <div className="hidden md:flex items-center space-x-1 ml-4 pl-4 border-l border-slate-200">
            <button
              id="nav-tab-board"
              onClick={() => onTabChange('board')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'board'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{isOwner ? 'All Work Orders' : 'My Assigned Work'} ({activeOrdersCount})</span>
            </button>

            <button
              id="nav-tab-history"
              onClick={() => onTabChange('history')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'history'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>{isOwner ? 'Order Archive' : 'My Completed Work'}</span>
            </button>

            <button
              id="nav-tab-chat"
              onClick={() => onTabChange('chat')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all relative ${
                activeTab === 'chat'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{isOwner ? 'Workshop Chat' : 'Chat with Mother'}</span>
            </button>
          </div>
        </div>

        {/* Right Tools & Account Switcher */}
        <div className="flex items-center space-x-2 sm:space-x-2.5">
          
          {/* Refresh Tool */}
          <button
            id="btn-refresh-state"
            onClick={onRefresh}
            title="Refresh studio state"
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
          </button>

          {/* Mother: View Specialists Directory */}
          {isOwner && (
            <button
              id="btn-tailors-directory"
              onClick={onOpenTailorsDirectory}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200/80 flex items-center space-x-1.5 transition-all"
              title="Inspect tailor specialists & workloads"
            >
              <Users className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden sm:inline">Specialists</span>
              <span className="bg-slate-200 text-slate-700 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                {tailorsCount}
              </span>
            </button>
          )}

          {/* Mother: New Work Order Action Button */}
          {isOwner && (
            <button
              id="btn-create-work-order"
              onClick={onOpenNewOrder}
              className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white px-3.5 sm:px-4 py-1.5 rounded-lg text-xs font-bold shadow-xs flex items-center space-x-1.5 transition-all"
            >
              <PlusCircle className="w-3.5 h-3.5 text-blue-100" />
              <span>+ Assign Work</span>
            </button>
          )}

          {/* User Profile Info */}
          <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
            <div className="flex items-center space-x-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs text-white ${
                isOwner ? 'bg-amber-600' : currentUser?.avatarBg || 'bg-indigo-600'
              }`}>
                {currentUser?.name ? currentUser.name[0] : 'U'}
              </div>
              <div className="text-left hidden lg:block">
                <span className="text-xs font-bold text-slate-800 block leading-tight">
                  {currentUser?.name || 'User'}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  @{currentUser?.username || currentUser?.name.toLowerCase()}
                </span>
              </div>
            </div>

            {/* Switch Account Modal Button */}
            <button
              id="btn-switch-account"
              onClick={onOpenAuthModal}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
              title="Switch Account / PIN"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
            </button>

            {/* Logout Button */}
            <button
              id="btn-logout"
              onClick={onLogout}
              className="flex items-center space-x-1 px-2.5 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-all"
              title="Log out from this account"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>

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
          <span>Archive</span>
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
