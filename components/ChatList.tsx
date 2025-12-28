import React from 'react';
import { ChatSession } from '../types';
import { MessageSquare, Users, Settings, Search, Inbox, MessageSquarePlus, Smartphone } from 'lucide-react';

interface ChatListProps {
  chats: ChatSession[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onOpenTools: () => void;
  onOpenCreateGroup: () => void;
  pushStatus: 'granted' | 'denied' | 'default' | 'unsupported';
  onEnablePush: () => void;
}

const ChatList: React.FC<ChatListProps> = ({ chats, activeChatId, onSelectChat, onOpenTools, onOpenCreateGroup, pushStatus, onEnablePush }) => {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const inboxChats = chats.filter(c => c.type !== 'broadcast');

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Sidebar Header */}
      <div className="bg-gray-100 py-3 px-4 flex justify-between items-center h-16 border-b border-gray-300 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-[#008069] flex items-center justify-center text-white font-bold">
            A
          </div>
          <span className="font-semibold text-gray-700">Administración</span>
        </div>
        <div className="flex space-x-1 text-gray-600">
          <button onClick={onOpenCreateGroup} className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-[#008069]" title="Crear Nuevo Grupo">
            <MessageSquarePlus size={20} />
          </button>
          <button onClick={onOpenTools} className="p-2 hover:bg-gray-200 rounded-lg transition-colors" title="Herramientas de Difusión">
            <Users size={20} />
          </button>
          <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors" title="Configuración">
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-3 border-b border-gray-100 bg-white shrink-0">
        <div className="bg-gray-100 rounded-lg px-3 py-2 flex items-center">
          <Search size={16} className="text-gray-400 mr-2" />
          <input type="text" placeholder="Buscar incidencia o afiliado..." className="bg-transparent w-full text-sm outline-none placeholder-gray-500" />
        </div>
      </div>

      <div className="px-4 py-2 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100 flex items-center gap-1">
        <Inbox size={12} /> Bandeja de Entrada ({inboxChats.length})
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {inboxChats.map((chat) => (
          <div
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={`flex items-center px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors border-b border-gray-100 ${activeChatId === chat.id ? 'bg-blue-50 border-l-4 border-l-[#008069]' : ''
              }`}
          >
            <div className="relative w-12 h-12 mr-3 shrink-0">
              <img src={chat.avatar} alt={chat.name} className="w-full h-full rounded-full object-cover border border-gray-200" />

              {/* WhatsApp Badge */}
              {chat.channel === 'whatsapp' && (
                <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                  <div className="w-4 h-4 rounded-full bg-[#25D366] flex items-center justify-center text-white">
                    <Smartphone size={10} />
                  </div>
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline mb-0.5">
                <h4 className={`text-sm font-medium truncate ${chat.unreadCount > 0 ? 'text-gray-900 font-bold' : 'text-gray-700'}`}>
                  {chat.name}
                </h4>
                <span className={`text-[10px] ${chat.unreadCount > 0 ? 'text-[#008069] font-bold' : 'text-gray-400'}`}>
                  {formatTime(chat.lastMessageTime)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <p className={`text-xs truncate pr-2 ${chat.unreadCount > 0 ? 'text-gray-800 font-medium' : 'text-gray-500'}`}>
                  {chat.channel === 'whatsapp' && <span className="text-green-600 mr-1">[WA]</span>}
                  {chat.lastMessage}
                </p>
                {chat.unreadCount > 0 && (
                  <div className="bg-[#008069] text-white text-[10px] font-bold h-4 min-w-[16px] px-1 flex items-center justify-center rounded-full">
                    {chat.unreadCount}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Push Notification Button */}
      {pushStatus === 'default' && (
        <div className="p-4 bg-gray-50 border-t border-gray-200">
          <button
            onClick={onEnablePush}
            className="w-full py-2 bg-orange-100 text-orange-700 font-bold text-xs rounded-lg border border-orange-200 hover:bg-orange-200 transition-colors flex items-center justify-center gap-2"
          >
            <Smartphone size={14} /> Activar Notificaciones
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatList;