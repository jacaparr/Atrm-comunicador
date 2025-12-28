
import React, { useState, useEffect } from 'react';
import { X, Save, MessageCircle, AlertTriangle, CheckCircle, Server, Send, Bot, Settings, ExternalLink, Info, Copy, Sparkles } from 'lucide-react';
import { getWhatsAppConfig, saveWhatsAppConfig } from '../services/whatsappService';
import { getTelegramConfig, saveTelegramConfig } from '../services/telegramService';

interface WhatsAppConfigModalProps {
  onClose: () => void;
}

const WhatsAppConfigModal: React.FC<WhatsAppConfigModalProps> = ({ onClose }) => {
  const [phoneId, setPhoneId] = useState('');
  const [token, setToken] = useState('');
  const [tgToken, setTgToken] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'telegram' | 'ai'>('telegram');

  useEffect(() => {
    const waConfig = getWhatsAppConfig();
    if (waConfig) {
      setPhoneId(waConfig.phoneNumberId);
      setToken(waConfig.accessToken);
    }
    const tgConfig = getTelegramConfig();
    if (tgConfig) {
      setTgToken(tgConfig.botToken);
    }
    const savedGemini = localStorage.getItem('atrm_gemini_key');
    if (savedGemini) {
      setGeminiKey(savedGemini);
    }
  }, []);

  const handleSave = () => {
    setStatus('saving');
    saveWhatsAppConfig({ phoneNumberId: phoneId.trim(), accessToken: token.trim() });
    saveTelegramConfig({ botToken: tgToken.trim() });
    localStorage.setItem('atrm_gemini_key', geminiKey.trim());

    setTimeout(() => {
      setStatus('saved');
      setTimeout(onClose, 800);
    }, 800);
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-[#111b21] w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[90vh] border border-white/10">

        {/* Header */}
        <div className="bg-[#202c33] p-5 flex justify-between items-center text-white shrink-0 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#0088cc]/20 rounded-lg text-[#0088cc]">
              <Settings size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#e9edef]">Conexión ATRM</h2>
              <p className="text-xs text-[#8696a0]">Gestiona tus canales de comunicación</p>
            </div>
          </div>
          <button onClick={onClose} className="hover:bg-white/10 rounded-full p-2 transition text-[#8696a0] hover:text-[#e9edef]">
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex bg-[#111b21] border-b border-[#2a3942] shrink-0">
          <button
            onClick={() => setActiveTab('telegram')}
            className={`flex-1 py-4 text-sm font-bold uppercase transition-all border-b-2 flex items-center justify-center gap-3 ${activeTab === 'telegram' ? 'text-[#0088cc] border-[#0088cc] bg-[#1c2a33]' : 'text-[#8696a0] border-transparent hover:bg-[#182229]'
              }`}
          >
            <Send size={18} /> Telegram
          </button>
          <button
            onClick={() => setActiveTab('whatsapp')}
            className={`flex-1 py-4 text-sm font-bold uppercase transition-all border-b-2 flex items-center justify-center gap-3 ${activeTab === 'whatsapp' ? 'text-[#00a884] border-[#00a884] bg-[#1c2a33]' : 'text-[#8696a0] border-transparent hover:bg-[#182229]'
              }`}
          >
            <MessageCircle size={18} /> WhatsApp
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`flex-1 py-4 text-sm font-bold uppercase transition-all border-b-2 flex items-center justify-center gap-3 ${activeTab === 'ai' ? 'text-purple-500 border-purple-500 bg-[#1c2a33]' : 'text-[#8696a0] border-transparent hover:bg-[#182229]'
              }`}
          >
            <Sparkles size={18} /> IA Google
          </button>
        </div>

        {/* Body */}
        <div className="p-8 bg-[#111b21] flex-1 overflow-y-auto text-[#e9edef] scrollbar-hide">

          {activeTab === 'telegram' && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-blue-900/20 p-6 rounded-xl border border-blue-800/40">
                <h3 className="text-[#0088cc] font-bold mb-4 flex items-center gap-2 text-lg">
                  <Bot size={22} /> Configuración en 3 Pasos
                </h3>
                <div className="space-y-4">
                  <div className="flex gap-4 items-start">
                    <div className="w-6 h-6 rounded-full bg-[#0088cc] text-white text-[10px] font-bold flex items-center justify-center shrink-0">1</div>
                    <p className="text-xs text-[#d1d7db] leading-relaxed">
                      Entra en Telegram y busca al usuario <strong className="text-white">@BotFather</strong>.
                    </p>
                  </div>
                  <div className="flex gap-4 items-start">
                    <div className="w-6 h-6 rounded-full bg-[#0088cc] text-white text-[10px] font-bold flex items-center justify-center shrink-0">2</div>
                    <p className="text-xs text-[#d1d7db] leading-relaxed">
                      Usa el comando <code className="bg-black/30 px-1.5 py-0.5 rounded text-blue-300">/newbot</code>. Dale un nombre (ej: ATRM Informa) y un alias que termine en "bot".
                    </p>
                  </div>
                  <div className="flex gap-4 items-start">
                    <div className="w-6 h-6 rounded-full bg-[#0088cc] text-white text-[10px] font-bold flex items-center justify-center shrink-0">3</div>
                    <p className="text-xs text-[#d1d7db] leading-relaxed">
                      Copia el <strong className="text-white">HTTP API Token</strong> que te enviará y pégalo abajo.
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer" className="flex-1 flex justify-center items-center gap-2 bg-[#0088cc] text-white py-3 rounded-xl font-bold text-sm hover:bg-[#0077b5] transition-all shadow-lg">
                    Abrir @BotFather <ExternalLink size={16} />
                  </a>
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-[11px] font-bold text-[#8696a0] uppercase tracking-widest pl-1">Token de Acceso de Telegram</label>
                <div className="relative group">
                  <Send className="absolute left-4 top-4 text-[#8696a0] group-focus-within:text-[#0088cc] transition-colors" size={20} />
                  <input
                    type="text"
                    value={tgToken}
                    onChange={(e) => setTgToken(e.target.value)}
                    placeholder="Ej: 1234567890:AAF_G..."
                    className="w-full bg-[#2a3942] text-[#d1d7db] pl-12 pr-4 py-4 rounded-xl border border-transparent focus:border-[#0088cc] focus:outline-none transition-all placeholder-[#8696a0]/40 font-mono text-sm"
                  />
                </div>
                <p className="text-[10px] text-[#8696a0] italic pl-1">
                  * Este token permite que la plataforma ATRM envíe mensajes automáticos y manuales a los afiliados.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'whatsapp' && (
            <div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
              <div className="bg-amber-900/10 p-6 rounded-xl border border-amber-800/30">
                <h3 className="text-amber-500 font-bold mb-3 flex items-center gap-2 text-lg">
                  <Info size={22} /> Próximo Paso: WhatsApp
                </h3>
                <p className="text-xs text-[#d1d7db] leading-relaxed mb-6">
                  Cuando consigas acceso al portal de desarrolladores de Meta, deberás configurar estos campos para habilitar los mensajes directos.
                </p>
                <div className="grid grid-cols-1 gap-3">
                  <div className="bg-black/30 p-4 rounded-xl border border-white/5 flex items-center justify-between group">
                    <div>
                      <p className="text-[10px] text-amber-500 font-bold uppercase">Estado</p>
                      <p className="text-sm font-bold text-[#e9edef]">Pendiente de API</p>
                    </div>
                    <a href="https://developers.facebook.com/" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 rounded-lg text-[#8696a0] group-hover:text-white transition-colors">
                      <ExternalLink size={18} />
                    </a>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-[#8696a0] uppercase mb-2 tracking-wider">ID de Teléfono</label>
                  <div className="relative group">
                    <Server className="absolute left-4 top-3.5 text-[#8696a0] group-focus-within:text-[#00a884] transition-colors" size={20} />
                    <input
                      type="text"
                      value={phoneId}
                      onChange={(e) => setPhoneId(e.target.value)}
                      placeholder="Copia el ID de la consola de Meta"
                      className="w-full bg-[#2a3942] text-[#d1d7db] pl-12 pr-4 py-3.5 rounded-xl border border-transparent focus:border-[#00a884] focus:outline-none transition-all placeholder-[#8696a0]/40 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#8696a0] uppercase mb-2 tracking-wider">Token Permanente</label>
                  <textarea
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Token de Usuario del Sistema"
                    rows={4}
                    className="w-full bg-[#2a3942] text-[#d1d7db] px-4 py-3 rounded-xl border border-transparent focus:border-[#00a884] focus:outline-none transition-all placeholder-[#8696a0]/40 font-mono text-[10px] resize-none"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-purple-900/20 p-6 rounded-xl border border-purple-800/40">
                <h3 className="text-purple-400 font-bold mb-4 flex items-center gap-2 text-lg">
                  <Sparkles size={22} /> Inteligencia Artificial
                </h3>
                <p className="text-xs text-[#d1d7db] leading-relaxed mb-4">
                  Para usar la "Varita Mágica" y redactar mensajes automáticamente, necesitas una API Key de Google Gemini. Es gratuita.
                </p>
                <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-purple-700 transition-colors">
                  Conseguir API Key Gratis <ExternalLink size={14} />
                </a>
              </div>

              <div className="space-y-3">
                <label className="block text-[11px] font-bold text-[#8696a0] uppercase tracking-widest pl-1">Google Gemini API Key</label>
                <div className="relative group">
                  <Sparkles className="absolute left-4 top-4 text-[#8696a0] group-focus-within:text-purple-500 transition-colors" size={20} />
                  <input
                    type="password"
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    placeholder="Pegar API Key aquí..."
                    className="w-full bg-[#2a3942] text-[#d1d7db] pl-12 pr-4 py-4 rounded-xl border border-transparent focus:border-purple-500 focus:outline-none transition-all placeholder-[#8696a0]/40 font-mono text-sm"
                  />
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-6 bg-[#202c33] flex justify-between items-center shrink-0 border-t border-white/5">
          <div className="flex items-center gap-2 text-[10px] text-[#8696a0]">
            <ShieldCheck size={14} className="text-green-500" /> Cifrado de extremo a extremo
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-6 py-3 text-[#8696a0] hover:text-white transition-colors text-sm font-bold"
            >
              Cerrar
            </button>
            <button
              onClick={handleSave}
              disabled={status !== 'idle'}
              className={`px-10 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-xl active:scale-95 ${status === 'saved' ? 'bg-[#00a884] text-white' : 'bg-[#0088cc] hover:bg-[#0077b5] text-white'
                }`}
            >
              {status === 'saved' ? <CheckCircle size={20} /> : <Save size={20} />}
              {status === 'saved' ? 'Guardado con éxito' : 'Guardar Cambios'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

const ShieldCheck = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" /><path d="m9 12 2 2 4-4" /></svg>
);

export default WhatsAppConfigModal;
