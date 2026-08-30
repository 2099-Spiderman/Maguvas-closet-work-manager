import React from 'react';
import { UserRole } from '../types';
import { ShieldCheck, Scissors, Sparkles, Check, ArrowRight, UserCheck } from 'lucide-react';

interface UserSelectorModalProps {
  isOpen: boolean;
  currentUser: UserRole;
  onSelectUser: (user: UserRole) => void;
  onClose?: () => void;
}

export const UserSelectorModal: React.FC<UserSelectorModalProps> = ({
  isOpen,
  currentUser,
  onSelectUser,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-2xl border border-slate-200 relative overflow-hidden">
        {/* Subtle decorative top bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-blue-600" />

        <div className="text-center mb-5">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50 text-blue-600 mb-2.5">
            <UserCheck className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Select Active Profile
          </h2>
          <p className="text-slate-500 text-xs mt-0.5">
            Switch between studio manager and workshop execution accounts.
          </p>
        </div>

        <div className="space-y-3">
          {/* Maguvas (Mother) Option */}
          <button
            id="select-user-maguvas"
            onClick={() => {
              onSelectUser('Maguvas');
              if (onClose) onClose();
            }}
            className={`w-full text-left p-3.5 rounded-lg border transition-all flex items-start space-x-3.5 ${
              currentUser === 'Maguvas'
                ? 'border-blue-600 bg-blue-50/60 shadow-2xs'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-base shrink-0 shadow-2xs">
              M
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900 flex items-center">
                  Maguvas
                  <span className="ml-2 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">
                    Mother & Assigner
                  </span>
                </span>
                {currentUser === 'Maguvas' && (
                  <span className="text-blue-600 flex items-center text-xs font-semibold">
                    <Check className="w-3.5 h-3.5 mr-1" /> Active
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Assign new dresses, set deadlines, priority, specs, measurements, and mark completed dresses as <strong>Received</strong>.
              </p>
            </div>
          </button>

          {/* Swetha (Tailor / Executor) Option */}
          <button
            id="select-user-swetha"
            onClick={() => {
              onSelectUser('Swetha');
              if (onClose) onClose();
            }}
            className={`w-full text-left p-3.5 rounded-lg border transition-all flex items-start space-x-3.5 ${
              currentUser === 'Swetha'
                ? 'border-indigo-600 bg-indigo-50/60 shadow-2xs'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-base shrink-0 shadow-2xs">
              S
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900 flex items-center">
                  Swetha
                  <span className="ml-2 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">
                    Tailoring Specialist
                  </span>
                </span>
                {currentUser === 'Swetha' && (
                  <span className="text-indigo-600 flex items-center text-xs font-semibold">
                    <Check className="w-3.5 h-3.5 mr-1" /> Active
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Receive cards, view measurements and photos, drag & drop across stages (In Progress → Ready → Dispatched → Shipped), and chat.
              </p>
            </div>
          </button>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
          <p className="text-[10px] text-slate-400">
            Work Studio syncs in real-time across both screens.
          </p>
          {onClose && (
            <button
              onClick={onClose}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-md hover:bg-slate-100"
            >
              Continue as {currentUser}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
