
import React, { useState, useEffect } from 'react';
import ChatList from './components/ChatList';
import ChatWindow from './components/ChatWindow';
import LoginScreen from './components/LoginScreen';
import ContactToolsModal from './components/ContactToolsModal';
import CreateGroupModal from './components/CreateGroupModal';
import WhatsAppConfigModal from './components/WhatsAppConfigModal';
import InstallPrompt from './components/InstallPrompt';
import { ChatSession, Message, Contact } from './types';
import { MOCK_CONTACTS } from './data/mockContacts';
import { LayoutDashboard, Users, MessageCircle, AlertCircle, Send, Radio, Settings, Bot, Database, Globe, ShieldCheck, Zap, AlertTriangle, Smartphone, ExternalLink, HelpCircle, ArrowRight, Bell, BellOff, BellRing } from 'lucide-react';
import { requestNotificationPermission, sendPushNotification } from './services/notificationService';
import { sendWhatsAppMessage, getWhatsAppConfig } from './services/whatsappService';
import { sendTelegramMessage, getTelegramConfig } from './services/telegramService';
import { io } from 'socket.io-client';

const socket = io();


const STORAGE_CHATS_KEY = 'atrm_chat_sessions_v3';
const STORAGE_CONTACTS_KEY = 'atrm_contacts_v3';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [showTools, setShowTools] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [pushStatus, setPushStatus] = useState<'granted' | 'denied' | 'default' | 'unsupported'>('default');

  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem(STORAGE_CONTACTS_KEY);
    return saved ? JSON.parse(saved) : MOCK_CONTACTS;
  });

  const [chats, setChats] = useState<ChatSession[]>([]);

  const [apiStatus, setApiStatus] = useState({
    whatsapp: false,
    telegram: false,
    database: true
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_CHATS_KEY, JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CONTACTS_KEY, JSON.stringify(contacts));
    const waConfig = getWhatsAppConfig();
    const tgConfig = getTelegramConfig();
    setApiStatus(prev => ({
      ...prev,
      whatsapp: !!(waConfig?.accessToken && waConfig?.phoneNumberId),
      telegram: !!tgConfig?.botToken
    }));
  }, [contacts, showConfig]);

  useEffect(() => {
    if (isAuthenticated) {
      checkPushPermission();
      fetchChats();

      // Conectar al socket para recibir mensajes en tiempo real
      socket.on('new_message', (data: any) => {
        handleIncomingMessage(data);
      });

      return () => {
        socket.off('new_message');
      };
    }
  }, [isAuthenticated]);

  const fetchChats = async () => {
    try {
      const token = localStorage.getItem('atrm_token');
      if (!token) return;

      const response = await fetch('/api/chats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        const mappedChats = data.map((c: any) => ({
          id: c.id,
          name: c.name,
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=random&color=fff`,
          lastMessage: c.lastMessage || 'Sin mensajes',
          lastMessageTime: c.lastMessageTime ? new Date(c.lastMessageTime) : new Date(),
          unreadCount: c.unreadCount || 0,
          type: 'direct',
          channel: c.phone.startsWith('TG-') ? 'telegram' : 'whatsapp',
          phoneNumber: c.phone.startsWith('TG-') ? undefined : c.phone,
          telegramChatId: c.telegram_chat_id,
          messages: []
        }));
        setChats(mappedChats);
      }
    } catch (error) {
      console.error("Error cargando chats:", error);
    }
  };

  const handleIncomingMessage = (data: any) => {
    setChats(prevChats => {
      // Buscar chat existente por teléfono (WhatsApp) o ChatID (Telegram)
      let chatIndex = prevChats.findIndex(c => {
        if (data.channel === 'whatsapp') return c.phoneNumber === data.from;
        if (data.channel === 'telegram') return c.telegramChatId === data.chatId;
        return false;
      });

      let newChats = [...prevChats];
      let targetChatId;

      if (chatIndex === -1) {
        // Crear nueva sesión si no existe
        const newId = `chat-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
        const newSession: ChatSession = {
          id: newId,
          name: data.name || 'Usuario Desconocido',
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name || 'U')}&background=random&color=fff`,
          lastMessage: data.text,
          lastMessageTime: new Date(data.timestamp),
          unreadCount: 1,
          type: 'direct',
          channel: data.channel,
          phoneNumber: data.channel === 'whatsapp' ? data.from : undefined,
          telegramChatId: data.channel === 'telegram' ? data.chatId : undefined,
          messages: []
        };
        newChats.unshift(newSession);
        chatIndex = 0;
        targetChatId = newId;
      } else {
        targetChatId = newChats[chatIndex].id;
      }

      // Añadir mensaje
      const newMessage: Message = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        senderId: 'user', // Viene del usuario
        text: data.text,
        timestamp: new Date(data.timestamp),
        isOwn: false,
        type: 'text',
        status: 'read'
      };

      const updatedChat = {
        ...newChats[chatIndex],
        messages: [...newChats[chatIndex].messages, newMessage],
        lastMessage: data.text,
        lastMessageTime: new Date(data.timestamp),
        unreadCount: (activeChatId === targetChatId) ? 0 : newChats[chatIndex].unreadCount + 1
      };

      newChats[chatIndex] = updatedChat;

      // Reordenar por fecha
      return newChats.sort((a, b) => b.lastMessageTime.getTime() - a.lastMessageTime.getTime());
    });

    playNotificationSound();
  };

  const playNotificationSound = () => {
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3');
    audio.volume = 0.5;
    audio.play().catch(e => console.debug('Audio bloqueado'));
  };


  const checkPushPermission = async () => {
    console.log('Verificando permisos de notificación...');
    const result = await requestNotificationPermission();
    console.log('Resultado del permiso:', result);
    setPushStatus(result as any);

    // Forzar actualización después de un momento
    setTimeout(() => {
      const currentPermission = Notification.permission;
      console.log('Permiso actual después de timeout:', currentPermission);
      setPushStatus(currentPermission as any);
    }, 500);
  };

  const getOrCreateChatSession = (contact: Contact, channel: 'whatsapp' | 'telegram' | 'app'): string => {
    const existing = chats.find(c => c.phoneNumber === contact.phone || c.id === contact.id);
    if (existing) return existing.id;

    const newId = contact.id || `chat-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const newSession: ChatSession = {
      id: newId,
      name: contact.name,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(contact.name)}&background=random&color=fff`,
      lastMessage: 'Nueva conversación iniciada',
      lastMessageTime: new Date(),
      unreadCount: 0,
      type: 'direct',
      channel: channel,
      phoneNumber: contact.phone,
      telegramChatId: contact.telegramChatId,
      messages: []
    };

    setChats(prev => [newSession, ...prev]);
    return newId;
  };

  const handleSendMessage = async (chatId: string, text: string, sender: 'user' | 'bot', type: 'text' | 'image' = 'text') => {
    const targetChat = chats.find(c => c.id === chatId);
    if (!targetChat) return;

    const isOwnMessage = sender === 'user';
    setErrorStatus(null);

    if (isOwnMessage) {
      try {
        if (targetChat.channel === 'whatsapp' && targetChat.phoneNumber) {
          await sendWhatsAppMessage(targetChat.phoneNumber, text, type);
        } else if (targetChat.channel === 'telegram' && targetChat.telegramChatId) {
          await sendTelegramMessage(targetChat.telegramChatId, text, type);
        }
      } catch (err: any) {
        setErrorStatus(`Error en canal ${targetChat.channel}: ${err.message}`);
      }
    }

    setChats(prevChats => {
      const updated = prevChats.map(chat => {
        if (chat.id === chatId) {
          const newMessage: Message = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            senderId: sender,
            text: text,
            timestamp: new Date(),
            isOwn: isOwnMessage,
            type: type,
            status: isOwnMessage ? 'sent' : 'read'
          };

          return {
            ...chat,
            messages: [...chat.messages, newMessage],
            lastMessage: type === 'image' ? '📷 Imagen' : text,
            lastMessageTime: new Date(),
            unreadCount: (activeChatId === chatId) ? 0 : chat.unreadCount + (isOwnMessage ? 0 : 1)
          };
        }
        return chat;
      });
      return [...updated].sort((a, b) => b.lastMessageTime.getTime() - a.lastMessageTime.getTime());
    });

    if (!isOwnMessage) {
      sendPushNotification(`Mensaje de ${targetChat.name}`, text, targetChat.avatar);
    }
  };

  const handleBroadcast = async (message: string, count: number, selectedContacts: Contact[], platforms: { internal: boolean, whatsapp: boolean, telegram: boolean }) => {
    let successCount = 0;
    let failCount = 0;

    for (const contact of selectedContacts) {
      const channel = platforms.whatsapp ? 'whatsapp' : (platforms.telegram ? 'telegram' : 'app');
      const chatId = getOrCreateChatSession(contact, channel);

      try {
        await handleSendMessage(chatId, message, 'user');
        successCount++;
      } catch (e) {
        failCount++;
      }
    }
    alert(`Difusión completada:\n- Éxito: ${successCount}\n- Errores: ${failCount}`);
  };

  const handleStartDirectChat = (contact: Contact) => {
    const chatId = getOrCreateChatSession(contact, 'app');
    setActiveChatId(chatId);
    setShowTools(false);
  };

  if (!isAuthenticated) return <LoginScreen onLoginSuccess={() => setIsAuthenticated(true)} contacts={contacts} />;

  const activeChat = chats.find(c => c.id === activeChatId);

  return (
    <div className="flex justify-center bg-[#f0f2f5] min-h-screen h-screen py-0 md:py-4">
      <div className="w-full max-w-[1600px] bg-white h-full md:h-[96vh] md:rounded-2xl shadow-2xl flex overflow-hidden relative border border-gray-200">

        <div className={`w-full md:w-[380px] flex flex-col border-r border-gray-200 ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
          <ChatList
            chats={chats}
            activeChatId={activeChatId}
            onSelectChat={(id) => {
              setActiveChatId(id);
              setChats(prev => prev.map(c => c.id === id ? { ...c, unreadCount: 0 } : c));
            }}
            onOpenTools={() => setShowTools(true)}
            onOpenCreateGroup={() => setShowCreateGroup(true)}
            pushStatus={pushStatus}
            onEnablePush={checkPushPermission}
          />
        </div>

        <div className={`flex-1 flex flex-col bg-[#f8f9fa] ${!activeChatId ? 'hidden md:flex' : 'flex'}`}>
          {activeChat ? (
            <div className="flex-1 flex flex-col h-full relative">
              {errorStatus && (
                <div className="absolute top-16 left-0 right-0 z-50 bg-red-600 text-white px-4 py-2 text-xs flex justify-between items-center shadow-lg">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={14} />
                    <span>{errorStatus}</span>
                  </div>
                  <button onClick={() => setErrorStatus(null)} className="hover:bg-white/20 p-1 rounded">Cerrar</button>
                </div>
              )}
              <ChatWindow
                chat={activeChat}
                onBack={() => setActiveChatId(null)}
                onSendMessage={handleSendMessage}
              />
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-y-auto">
              {/* Dashboard Header */}
              <div className="bg-white p-10 border-b border-gray-200 shrink-0">
                <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                  <div>
                    <h1 className="text-4xl font-black text-gray-900 flex items-center gap-3">
                      <LayoutDashboard className="text-[#008069]" size={40} />
                      ATRM Conecta
                    </h1>
                    <p className="text-gray-500 mt-3 text-lg font-medium">Gestión Sindical Región de Murcia</p>
                  </div>
                  <div className="flex flex-col gap-3 items-end">
                    <div className="flex gap-2">
                      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black border ${pushStatus === 'granted' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                        {pushStatus === 'granted' ? <BellRing size={12} /> : <BellOff size={12} />}
                        PUSH: {pushStatus === 'granted' ? 'ON' : 'OFF'}
                      </div>
                      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black border ${apiStatus.telegram ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-gray-100 text-gray-400 border-gray-200'}`}>
                        TG: {apiStatus.telegram ? 'ACTIVO' : 'OFF'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-10 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">

                {/* Notification Help Card */}
                {pushStatus !== 'granted' && (
                  <div className="bg-white border-2 border-dashed border-orange-200 rounded-3xl p-8 flex flex-col md:flex-row items-center gap-6">
                    <div className="p-4 bg-orange-50 rounded-2xl text-orange-500">
                      <Bell size={32} className="animate-bounce" />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                      <h3 className="font-bold text-gray-800 text-lg">Activa las notificaciones Push</h3>
                      <p className="text-sm text-gray-500 mt-1">Recibe avisos urgentes aunque la aplicación esté cerrada.</p>
                    </div>
                    <button
                      onClick={checkPushPermission}
                      className="bg-orange-500 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg hover:bg-orange-600 transition-all"
                    >
                      Habilitar Ahora
                    </button>
                  </div>
                )}

                {/* Telegram Priority Card */}
                {!apiStatus.telegram && (
                  <div className="bg-gradient-to-r from-[#0088cc] to-[#00a2ed] rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden group">
                    <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                      <div className="p-5 bg-white/20 rounded-full backdrop-blur-md">
                        <Bot size={50} />
                      </div>
                      <div className="flex-1">
                        <h2 className="text-2xl font-black mb-2">Puesta en marcha con Telegram</h2>
                        <p className="text-blue-50 text-sm mb-6 opacity-90 leading-relaxed">
                          Crea tu bot en segundos y empieza a enviar comunicados reales a los afiliados hoy mismo.
                        </p>
                        <button
                          onClick={() => setShowConfig(true)}
                          className="bg-white text-[#0088cc] px-8 py-3 rounded-xl font-black text-sm shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                        >
                          Vincular Bot de Telegram <ArrowRight size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Main Action Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div onClick={() => setShowTools(true)} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 group hover:border-[#008069] cursor-pointer transition-all">
                    <div className="w-16 h-16 rounded-2xl bg-green-50 text-[#008069] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                      <Radio size={32} />
                    </div>
                    <h3 className="text-xl font-black text-gray-900 mb-2">Nueva Difusión Masiva</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">Envía un comunicado a todos los afiliados por WhatsApp, Telegram o App interna con un solo clic.</p>
                  </div>
                  <div onClick={() => setShowConfig(true)} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 group hover:border-blue-500 cursor-pointer transition-all">
                    <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                      <Smartphone size={32} />
                    </div>
                    <h3 className="text-xl font-black text-gray-900 mb-2">Canales Conectados</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">Gestiona tus tokens de API y verifica el estado de conexión con Meta y Telegram.</p>
                  </div>
                </div>

                {/* Stats Section */}
                <div className="bg-gray-900 rounded-[40px] p-12 text-white shadow-2xl">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
                    <div>
                      <p className="text-5xl font-black text-[#00a884] mb-2">{contacts.length}</p>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Afiliados Totales</p>
                    </div>
                    <div>
                      <p className="text-5xl font-black text-[#0088cc] mb-2">{chats.length}</p>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Canales Abiertos</p>
                    </div>
                    <div>
                      <p className="text-5xl font-black text-orange-400 mb-2">100%</p>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Disponibilidad</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modals */}
        {showTools && (
          <ContactToolsModal
            onClose={() => setShowTools(false)}
            onSendBroadcast={handleBroadcast}
            contacts={contacts}
            onUpdateContacts={setContacts}
            onStartChat={handleStartDirectChat}
          />
        )}
        {showCreateGroup && <CreateGroupModal onClose={() => setShowCreateGroup(false)} onCreate={() => { }} contacts={contacts} />}
        {showConfig && <WhatsAppConfigModal onClose={() => setShowConfig(false)} />}
        <InstallPrompt />
      </div>
    </div>
  );
};

export default App;
