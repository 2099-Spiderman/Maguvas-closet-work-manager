import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, UserProfile, WorkOrder } from '../types';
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
  Users,
  Paperclip,
} from 'lucide-react';

interface WorkshopChatProps {
  messages: ChatMessage[];
  currentUser: UserProfile | null;
  tailors: UserProfile[];
  selectedTailorChat: string;
  onSelectTailorChat: (tailorName: string) => void;
  activeOrders: WorkOrder[];
  onSendMessage: (
    text: string,
    recipientName?: string,
    orderRefId?: string,
    orderRefTitle?: string
  ) => Promise<void>;
  onSelectOrder?: (order: WorkOrder) => void;
}

export const WorkshopChat: React.FC<WorkshopChatProps> = ({
  messages,
  currentUser,
  tailors,
  selectedTailorChat,
  onSelectTailorChat,
  activeOrders,
  onSendMessage,
  onSelectOrder,
}) => {
  const [inputText, setInputText] = useState('');
  const [selectedOrderRef, setSelectedOrderRef] = useState<string>('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isOwner = currentUser?.role === 'owner';
  const onlyTailors = tailors.filter((t) => t.role === 'tailor');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Messages to display:
  // If Owner: filter messages that are between Mother and selectedTailorChat, or broadcast
  // If Tailor: messages are already filtered by server to only include this Tailor and Mother
  const displayedMessages = messages.filter((msg) => {
    const sender = msg.senderName || (msg as any).sender;
    const recipient = msg.recipientName;
    if (!isOwner) return true;
    if (!selectedTailorChat || selectedTailorChat === 'all') return true;
    return (
      recipient === selectedTailorChat ||
      sender === selectedTailorChat ||
      (!recipient && sender === 'Swetha' && selectedTailorChat === 'Swetha')
    );
  });

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setIsSending(true);
    try {
      const order = activeOrders.find((o) => o.id === selectedOrderRef);
      const recipient = isOwner ? selectedTailorChat : 'Maguvas';

      await onSendMessage(
        inputText.trim(),
        recipient,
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
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col h-[76vh]">
        
        {/* High Density Chat Header */}
        <div className="px-5 py-3 bg-slate-900 text-white flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white ${
              isOwner ? 'bg-amber-500' : currentUser?.avatarBg || 'bg-blue-600'
            }`}>
              {isOwner ? 'M' : currentUser?.name ? currentUser.name[0] : 'T'}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="font-bold text-sm text-white">
                  Workshop Communication Channel
                </h2>
                <span className="text-[10px] bg-slate-800 text-blue-400 font-mono px-2 py-0.2 rounded font-bold">
                  {isOwner ? `Direct with ${selectedTailorChat}` : 'Direct with Mother (Maguvas)'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                {isOwner
                  ? `Private chat between Atelier Owner (Maguvas) and ${selectedTailorChat}`
                  : `Private channel with Maguvas. No other tailors can read this chat.`}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-[10px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded border border-slate-700">
              Active: <strong className="text-blue-400">{currentUser?.name}</strong>
            </span>
          </div>
        </div>

        {/* Tailor Channel Switcher (Mother only) */}
        {isOwner && onlyTailors.length > 1 && (
          <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 flex items-center space-x-2 overflow-x-auto shrink-0">
            <span className="text-[10px] font-bold uppercase text-slate-500 flex items-center shrink-0">
              <Users className="w-3 h-3 mr-1 text-slate-400" />
              Chat With Tailor:
            </span>
            {onlyTailors.map((t) => {
              const isSelected = selectedTailorChat === t.name;
              return (
                <button
                  key={t.id}
                  onClick={() => onSelectTailorChat(t.name)}
                  className={`text-xs font-semibold px-3 py-1 rounded-lg transition-all flex items-center space-x-1.5 ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-white' : 'bg-emerald-500'}`} />
                  <span>{t.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Quick Suggestion Chips */}
        <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-200 flex items-center space-x-2 overflow-x-auto shrink-0">
          <span className="text-[10px] font-bold uppercase text-slate-400 shrink-0">Quick Text:</span>
          {[
            isOwner ? 'Posted a new urgent dress order' : 'Dispatched the stitched parcel',
            isOwner ? 'Please check the measurements carefully' : 'Fabric received, starting cutting now',
            'Need confirmation on sleeve specs',
            'Ready for dispatch today',
          ].map((snippet, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => sendQuickReply(snippet)}
              className="text-[10px] font-medium whitespace-nowrap bg-white hover:bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full border border-slate-200 transition-colors shrink-0"
            >
              {snippet}
            </button>
          ))}
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-50/50">
          {displayedMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <MessageSquare className="w-10 h-10 mb-2 opacity-40 text-slate-400" />
              <p className="font-bold text-slate-700 text-sm">No messages in this channel yet</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Say hello or ask questions regarding dress orders, patterns, and delivery deadlines!
              </p>
            </div>
          ) : (
            displayedMessages.map((msg) => {
              const sender = msg.senderName || (msg as any).sender;
              const isMe = sender === currentUser?.name || msg.senderId === currentUser?.id;
              const isSenderOwner = sender === 'Maguvas' || msg.senderRole === 'owner';

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center space-x-1.5 text-[10px] text-slate-500 mb-1 px-1">
                    <span
                      className={`font-bold flex items-center ${
                        isSenderOwner ? 'text-amber-700' : 'text-blue-600'
                      }`}
                    >
                      {sender}
                      {isSenderOwner ? (
                        <ShieldCheck className="w-3 h-3 ml-0.5 inline text-amber-600" />
                      ) : (
                        <Scissors className="w-3 h-3 ml-0.5 inline text-blue-600" />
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
                    className={`max-w-md sm:max-w-lg rounded-xl p-3 text-xs leading-relaxed shadow-2xs ${
                      isMe
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                    }`}
                  >
                    {/* Order Reference Tag if attached */}
                    {msg.orderRefTitle && (
                      <div
                        onClick={() => {
                          const order = activeOrders.find((o) => o.id === msg.orderRefId);
                          if (order && onSelectOrder) onSelectOrder(order);
                        }}
                        className={`mb-2 p-1.5 rounded flex items-center space-x-1.5 cursor-pointer text-[10px] font-bold ${
                          isMe
                            ? 'bg-blue-700/80 text-blue-100 hover:bg-blue-800'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <Tag className="w-3 h-3 shrink-0" />
                        <span className="truncate">Regarding: {msg.orderRefTitle}</span>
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

        {/* Message Input Bar */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 shrink-0 space-y-2">
          
          {/* Attach Order Selector */}
          {activeOrders.length > 0 && (
            <div className="flex items-center space-x-2 text-[11px]">
              <span className="text-slate-400 font-medium flex items-center">
                <Paperclip className="w-3 h-3 mr-1" />
                Attach Order:
              </span>
              <select
                value={selectedOrderRef}
                onChange={(e) => setSelectedOrderRef(e.target.value)}
                className="text-[11px] bg-slate-50 border border-slate-200 rounded px-2 py-0.5 text-slate-700 outline-none max-w-xs truncate"
              >
                <option value="">No order attached</option>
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
              type="text"
              placeholder={
                isOwner
                  ? `Send message to ${selectedTailorChat}...`
                  : `Send message to Maguvas (Mother)...`
              }
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 px-3.5 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-blue-500 outline-none text-slate-800"
            />

            <button
              type="submit"
              disabled={isSending || !inputText.trim()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-lg text-xs font-bold shadow-xs transition-all disabled:opacity-50 flex items-center space-x-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
