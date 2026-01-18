import React, { useState, useEffect, useRef } from 'react';
import { Send, ArrowLeft, Phone, Video, MoreVertical, Paperclip, Smile, Share2, Link, Copy, X, CheckCheck, FileIcon, ImageIcon, FileText, MessageCircle, Wand2, Loader2 } from 'lucide-react';
import { ChatSession, Message } from '../types';
import { sendMessageToGemini, draftMessage } from '../services/geminiService';
import { Content } from '@google/genai';
import { getKnowledgeBase } from '../data/knowledgeBase';

interface ChatWindowProps {
  chat: ChatSession;
  onBack: () => void;
  onSendMessage: (chatId: string, text: string, sender: 'user' | 'bot', type?: 'text' | 'image') => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ chat, onBack, onSendMessage }) => {
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isDrafting, setIsDrafting] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat.messages, isTyping]);

  const handleDraft = async () => {
    if (!inputText.trim()) return;
    const apiKey = localStorage.getItem('atrm_gemini_key') || '';
    if (!apiKey) {
      alert('Por favor, configura tu API Key de Google Gemini en la configuración.');
      return;
    }
    setIsDrafting(true);
    try {
      const drafted = await draftMessage(inputText, apiKey, 'formal');
      setInputText(drafted);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDrafting(false);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const userMsgText = inputText;
    setInputText('');
    onSendMessage(chat.id, userMsgText, 'user');

    if (chat.type === 'bot') {
      setIsTyping(true);
      const history: Content[] = chat.messages.map(m => ({
        role: m.isOwn ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));
      history.push({ role: 'user', parts: [{ text: userMsgText }] });

      try {
        const reply = await sendMessageToGemini(history, userMsgText, chat.botContext);
        onSendMessage(chat.id, reply, 'bot');
      } catch (e) {
        onSendMessage(chat.id, "Lo siento, hubo un error de conexión.", 'bot');
      } finally {
        setIsTyping(false);
      }
    }
  };

  const handleAttach = (type: string) => {
    setShowAttachMenu(false);
    // En una versión real con backend, aquí se subiría el archivo a S3/Meta
    onSendMessage(chat.id, `📎 Archivo adjunto: ${type}`, 'user');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-full bg-[#efeae2] relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center px-4 py-2 bg-[#008069] text-white shrink-0 z-20 shadow-md">
        <button onClick={onBack} className="mr-2 md:hidden">
          <ArrowLeft size={24} />
        </button>
        <div className="flex items-center flex-1">
          <div className="w-10 h-10 rounded-full bg-gray-300 mr-3 overflow-hidden border border-white/20">
            <img src={chat.avatar} alt={chat.name} className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col">
            <h3 className="font-semibold text-base leading-tight flex items-center gap-2">
              {chat.name}
              {chat.channel === 'whatsapp' && (
                <span className="text-[9px] bg-green-400 text-green-900 px-1.5 py-0.5 rounded font-bold uppercase">WhatsApp</span>
              )}
            </h3>
            <span className="text-[11px] opacity-80">
              {isTyping ? 'Escribiendo...' : (chat.isOnline ? 'En línea' : 'Chat Sindical')}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          {chat.type === 'bot' && (
            <button onClick={() => setShowShareModal(true)} title="Compartir"><Share2 size={20} /></button>
          )}
          <Video size={20} className="cursor-pointer hidden sm:block opacity-80 hover:opacity-100" />
          <Phone size={18} className="cursor-pointer hidden sm:block opacity-80 hover:opacity-100" />
          <MoreVertical size={20} className="cursor-pointer" />
        </div>
      </div>

      {/* Chat Background */}
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none chat-bg"></div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 z-10 space-y-3 scrollbar-hide relative">
        {chat.messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full opacity-30">
            {/* Added missing import for MessageCircle */}
            <MessageCircle size={64} className="mb-2" />
            <p className="text-sm font-medium">No hay mensajes en esta conversación</p>
          </div>
        )}

        {chat.messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] md:max-w-[70%] rounded-xl px-3 py-2 shadow-sm relative text-sm ${msg.isOwn ? 'bg-[#d9fdd3] rounded-tr-none' : 'bg-white rounded-tl-none'
              }`}>
              {msg.type === 'image' ? (
                <div className="flex flex-col">
                  <img
                    src={msg.text}
                    alt="Imagen adjunta"
                    className="rounded-lg max-w-full h-auto mb-1 cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => window.open(msg.text, '_blank')}
                  />
                  <span className="text-[10px] text-gray-500 self-end">Imagen</span>
                </div>
              ) : msg.text.startsWith('📎') ? (
                <div className="flex items-center gap-3 p-2 bg-black/5 rounded-lg border border-black/5">
                  <FileText className="text-[#008069]" />
                  <div>
                    <p className="font-bold text-xs">Documento_Denuncia.pdf</p>
                    <p className="text-[10px] text-gray-500">Archivo Adjunto</p>
                  </div>
                </div>
              ) : (
                <div className="whitespace-pre-wrap break-words leading-relaxed">{msg.text}</div>
              )}
              <div className="flex items-center justify-end gap-1 mt-1">
                <span className="text-[10px] text-gray-500">{formatTime(msg.timestamp)}</span>
                {msg.isOwn && <CheckCheck size={14} className="text-blue-500" />}
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white rounded-lg rounded-tl-none px-4 py-2 shadow-sm">
              <span className="flex space-x-1">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Attach Menu */}
      {showAttachMenu && (
        <div className="absolute bottom-16 left-4 bg-white rounded-xl shadow-xl p-4 z-30 animate-in slide-in-from-bottom-5 fade-in duration-200 grid grid-cols-3 gap-4 w-64">
          <div className="flex flex-col items-center gap-1 cursor-pointer group" onClick={() => document.getElementById('file-upload')?.click()}>
            <div className="w-12 h-12 rounded-full bg-purple-500 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <ImageIcon className="text-white" size={20} />
            </div>
            <span className="text-xs font-medium text-gray-600">Fotos</span>
          </div>
          <div className="flex flex-col items-center gap-1 cursor-pointer group">
            <div className="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <Video className="text-white" size={20} />
            </div>
            <span className="text-xs font-medium text-gray-600">Cámara</span>
          </div>
          <div className="flex flex-col items-center gap-1 cursor-pointer group">
            <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <FileText className="text-white" size={20} />
            </div>
            <span className="text-xs font-medium text-gray-600">Documento</span>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="bg-[#f0f2f5] px-3 py-3 flex items-center space-x-2 z-20">
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept="image/*"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) {
              const formData = new FormData();
              formData.append('file', file);
              const token = localStorage.getItem('atrm_token');

              try {
                // Subir archivo
                const res = await fetch('/api/upload', {
                  method: 'POST',
                  headers: { 'Authorization': `Bearer ${token}` },
                  body: formData
                });
                const data = await res.json();

                // Enviar mensaje con la imagen
                onSendMessage(chat.id, data.url, 'user', 'image');
                setShowAttachMenu(false);
              } catch (err) {
                console.error("Error subiendo archivo", err);
              }
            }
          }}
        />
        <button onClick={() => setShowAttachMenu(!showAttachMenu)} className={`p-2 transition-colors ${showAttachMenu ? 'text-[#008069] rotate-45' : 'text-gray-500'}`}>
          <Paperclip size={24} />
        </button>
        <div className="flex-1 bg-white rounded-full flex items-center px-4 py-2.5 shadow-sm border border-gray-200">
          <input
            type="text"
            className="flex-1 bg-transparent outline-none text-sm placeholder-gray-500"
            placeholder="Escribe un mensaje..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            onClick={handleDraft}
            disabled={!inputText.trim() || isDrafting}
            className={`mr-2 text-purple-500 hover:text-purple-700 transition-colors ${!inputText.trim() ? 'opacity-30 cursor-not-allowed' : 'opacity-100'}`}
            title="Mejorar con IA"
          >
            {isDrafting ? <Loader2 size={20} className="animate-spin" /> : <Wand2 size={20} />}
          </button>
          <button className="text-gray-400 hover:text-gray-600"><Smile size={20} /></button>
        </div>
        <button
          onClick={handleSend}
          disabled={!inputText.trim()}
          className={`p-3 rounded-full flex items-center justify-center transition-all shadow-md ${inputText.trim() ? 'bg-[#008069] text-white scale-100' : 'bg-gray-300 text-gray-500 scale-90'
            }`}
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;