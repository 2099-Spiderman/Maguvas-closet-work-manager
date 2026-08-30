import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, UserRole, WorkOrder } from '../types';
import {
  Send,
  MessageSquare,
  Sparkles,
  User,
  Scissors,
  ShieldCheck,
  Tag,
  Clock,
  CheckCheck,
} from 'lucide-react';

interface WorkshopChatProps {
  messages: ChatMessage[];
  currentUser: UserRole;
  activeOrders: WorkOrder[];
  onSendMessage: (text: string, orderRefId?: string, orderRefTitle?: string) => Promise<void>;
  onSelectOrder?: (order: WorkOrder) => void;
}

export const WorkshopChat: React.FC<WorkshopChatProps> = ({
  messages,
  currentUser,
  activeOrders,
  onSendMessage,
  onSelectOrder,
}) => {
  const [inputText, setInputText] = useState('');
  const [selectedOrderRef, setSelectedOrderRef] = useState<string>('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isMaguvas = currentUser === 'Maguvas';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setIsSending(true);
    try {
      const order = activeOrders.find((o) => o.id === selectedOrderRef);
      await onSendMessage(
        inputText.trim(),
        order?.id,
        order ? `${order.orderNumber} (${order.customerName})` : undefined
      );
      setInputText('');
      setSelectedOrderRef('');
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setIsSending(false);
    }
  };

  const sendQuickReply = (text: string) => {
    setInputText(text);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col h-[75vh]">
        
        {/* High Density Chat Header */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white ${isMaguvas ? 'bg-amber-500' : 'bg-pink-500'}`}>
              {isMaguvas ? 'M' : 'S'}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="font-bold text-sm text-white">
                  Workshop Communication Line
                </h2>
                <span className="text-[10px] bg-slate-800 text-blue-400 font-mono px-2 py-0.2 rounded font-bold">
                  Direct Line
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Connected between Maguvas (Design Owner) & Swetha (Tailoring Specialist)
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-[10px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded border border-slate-700">
              Active: <strong className="text-blue-400">{currentUser}</strong>
            </span>
          </div>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex items-center space-x-2 overflow-x-auto shrink-0">
          <span className="text-[10px] font-bold uppercase text-slate-400 shrink-0">Quick Text:</span>
          {[
            isMaguvas ? 'Posted a new urgent dress order' : 'Dispatched the stitched parcel',
            isMaguvas ? 'Please check the measurements carefully' : 'Fabric received, starting cutting now',
            'Need confirmation on sleeve specs',
            'Ready for dispatch today',
          ].map((snippet, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => sendQuickReply(snippet)}
              className="text-[10px] font-medium whitespace-nowrap bg-white hover:bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full border border-slate-200 transition-colors shrink-0"
            >
              {snippet}
            </button>
          ))}
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-50/50">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <MessageSquare className="w-10 h-10 mb-2 opacity-40 text-slate-400" />
              <p className="font-bold text-slate-700 text-sm">No messages yet</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Say hello or ask questions regarding dress orders, patterns, and delivery deadlines!
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.sender === currentUser;
              const isSenderMaguvas = msg.sender === 'Maguvas';

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center space-x-1.5 text-[10px] text-slate-500 mb-1 px-1">
                    <span
                      className={`font-bold flex items-center ${
                        isSenderMaguvas ? 'text-amber-700' : 'text-pink-600'
                      }`}
                    >
                      {msg.sender}
                      {isSenderMaguvas ? (
                        <ShieldCheck className="w-3 h-3 ml-0.5 inline text-amber-600" />
                      ) : (
                        <Scissors className="w-3 h-3 ml-0.5 inline text-pink-600" />
                      )}
                    </span>
                    <span>•</span>
                    <span>
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div
                    className={`max-w-[85%] sm:max-w-md rounded-xl p-3 shadow-2xs text-xs sm:text-sm leading-relaxed ${
                      isMe
                        ? 'bg-blue-600 text-white rounded-br-xs'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                    }`}
                  >
                    {/* Attached Order Reference if any */}
                    {msg.orderRefTitle && (
                      <div
                        className={`mb-1.5 px-2 py-1 rounded-md text-[10px] font-bold flex items-center space-x-1 ${
                          isMe ? 'bg-blue-700/80 text-blue-100' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Tag className="w-3 h-3" />
                        <span>Regarding: {msg.orderRefTitle}</span>
                      </div>
                    )}
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input & Reference Selector */}
        <form onSubmit={handleSend} className="p-3 sm:p-4 bg-white border-t border-slate-200 space-y-2 shrink-0">
          {/* Optional Order Tagging */}
          {activeOrders.length > 0 && (
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-slate-500 font-medium flex items-center text-[11px]">
                <Tag className="w-3 h-3 mr-1 text-slate-400" /> Tag Dress (Optional):
              </span>
              <select
                value={selectedOrderRef}
                onChange={(e) => setSelectedOrderRef(e.target.value)}
                className="text-[11px] border border-slate-200 rounded px-2 py-0.5 bg-slate-50 text-slate-700 focus:ring-1 focus:ring-blue-500 outline-none"
              >
                <option value="">-- General Message (No specific dress) --</option>
                {activeOrders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.orderNumber} - {o.customerName} ({o.title})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center space-x-2">
            <input
              id="input-workshop-chat"
              type="text"
              placeholder={`Type a message to ${isMaguvas ? 'Swetha' : 'Maguvas'}...`}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:bg-white text-slate-800 outline-none"
            />
            <button
              id="btn-send-workshop-chat"
              type="submit"
              disabled={isSending || !inputText.trim()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs sm:text-sm font-bold shadow-xs disabled:opacity-50 transition-all flex items-center space-x-1.5"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
