
import React, { useState } from 'react';
import { X, Copy, Users, Send, CheckCircle, FileText, Smartphone, Trash2, Plus, Upload, Search, MessageCircle, Plane, MessageSquare, Wand2, Loader2 } from 'lucide-react';
import { Contact } from '../types';
import { draftMessage } from '../services/geminiService';

interface ContactToolsModalProps {
  onClose: () => void;
  onSendBroadcast: (message: string, count: number, selected: Contact[], platforms: { internal: boolean, whatsapp: boolean, telegram: boolean }) => void;
  contacts: Contact[];
  onUpdateContacts: (newContacts: Contact[]) => void;
  onStartChat: (contact: Contact) => void;
}

const ContactToolsModal: React.FC<ContactToolsModalProps> = ({
  onClose,
  onSendBroadcast,
  contacts,
  onUpdateContacts,
  onStartChat
}) => {
  const [activeTab, setActiveTab] = useState<'contacts' | 'import' | 'broadcast'>('contacts');
  const [selectedSector, setSelectedSector] = useState<'All' | 'Viaria' | 'Edificios'>('All');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [copyFeedback, setCopyFeedback] = useState('');
  const [importText, setImportText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isDrafting, setIsDrafting] = useState(false);

  const [platforms, setPlatforms] = useState({
    internal: true,
    whatsapp: false,
    telegram: false
  });

  const [showDispatcher, setShowDispatcher] = useState(false);

  const handleDraft = async () => {
    console.log('🔍 handleDraft called');
    console.log('📝 broadcastMsg:', broadcastMsg);

    if (!broadcastMsg.trim()) {
      console.log('⚠️ Message is empty, returning');
      return;
    }

    const apiKey = localStorage.getItem('atrm_gemini_key') || '';
    console.log('🔑 API Key from localStorage:', apiKey ? `${apiKey.substring(0, 20)}...` : 'NOT FOUND');

    if (!apiKey) {
      console.error('❌ No API Key found in localStorage');
      alert('Por favor, configura tu API Key de Google Gemini en la configuración.');
      return;
    }

    console.log('✅ Starting AI improvement...');
    setIsDrafting(true);

    try {
      console.log('📤 Calling draftMessage...');
      const drafted = await draftMessage(broadcastMsg, apiKey, 'formal');
      console.log('✅ Received response:', drafted);
      setBroadcastMsg(drafted);
      console.log('✅ Message updated successfully');
    } catch (e) {
      console.error('❌ Error in handleDraft:', e);
      alert(`Error al mejorar el mensaje: ${e.message || 'Error desconocido'}`);
    } finally {
      setIsDrafting(false);
      console.log('🏁 handleDraft finished');
    }
  };

  const filteredContacts = contacts.filter(c => {
    const matchesSector = selectedSector === 'All' ? true : c.sector === selectedSector;
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.phone.includes(searchTerm);
    return matchesSector && matchesSearch;
  });

  const handleCopy = (format: 'csv' | 'phones' | 'names') => {
    let textToCopy = '';
    if (format === 'csv') {
      textToCopy = "Nombre,Teléfono,Telegram,Sector,Estado\n" + filteredContacts.map(c => `${c.name},${c.phone},${c.telegramUser || ''},${c.sector},${c.status}`).join('\n');
    } else if (format === 'phones') {
      textToCopy = filteredContacts.map(c => c.phone).join(',');
    } else if (format === 'names') {
      textToCopy = filteredContacts.map(c => `${c.name} (${c.phone})`).join('\n');
    }
    navigator.clipboard.writeText(textToCopy);
    setCopyFeedback(`Copiado como ${format}`);
    setTimeout(() => setCopyFeedback(''), 2000);
  };

  const handlePrepareBroadcast = () => {
    if (!broadcastMsg.trim()) return;
    onSendBroadcast(broadcastMsg, filteredContacts.length, filteredContacts, platforms);
    if (platforms.whatsapp || platforms.telegram) {
      setShowDispatcher(true);
    } else {
      onClose();
    }
  };

  const openWhatsApp = (phone: string, text: string) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const openTelegram = (user: string | undefined, text: string) => {
    if (!user) return alert("Usuario sin alias de Telegram");
    const url = `https://t.me/${user}`;
    window.open(url, '_blank');
  };

  const handleDeleteContact = (id: string) => {
    if (window.confirm('¿Seguro que quieres eliminar este afiliado?')) {
      const updated = contacts.filter(c => c.id !== id);
      onUpdateContacts(updated);
    }
  };

  const handleImportContacts = () => {
    if (!importText.trim()) return;
    const lines = importText.split(/[\n;]/);
    const newContacts: Contact[] = [];
    let addedCount = 0;

    lines.forEach(line => {
      const phoneMatch = line.match(/(?:(?:\+|00)34[\s.-]?)?([67]\d{2}[\s.-]?\d{3}[\s.-]?\d{3})/);
      if (phoneMatch) {
        const phone = phoneMatch[0].trim();
        let name = line.replace(phoneMatch[0], '').replace(/[,:-]/g, '').trim();
        if (!name) name = "Afiliado Importado";
        const exists = contacts.some(c => c.phone.replace(/\D/g, '') === phone.replace(/\D/g, ''));
        if (!exists) {
          newContacts.push({
            id: 'imp-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
            name: name,
            phone: phone,
            sector: 'Viaria',
            status: 'Activo'
          });
          addedCount++;
        }
      }
    });

    if (addedCount > 0) {
      onUpdateContacts([...contacts, ...newContacts]);
      setImportText('');
      alert(`Importados ${addedCount} contactos.`);
      setActiveTab('contacts');
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[85vh] animate-in zoom-in duration-200">
        <div className="bg-[#008069] p-4 flex justify-between items-center text-white shrink-0">
          <div className="flex items-center gap-2">
            <Users className="text-white" />
            <h2 className="text-lg font-semibold">Herramientas de Afiliación</h2>
          </div>
          <button onClick={onClose} className="hover:bg-white/20 rounded-full p-1"><X size={24} /></button>
        </div>

        <div className="flex border-b border-gray-200 shrink-0 bg-gray-50">
          {['contacts', 'import', 'broadcast'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 py-3 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${activeTab === tab ? 'text-[#008069] border-[#008069] bg-white' : 'text-gray-500 border-transparent hover:bg-gray-100'
                }`}
            >
              {tab === 'contacts' ? 'Directorio' : tab === 'import' ? 'Importar' : 'Difusión'}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-hidden flex flex-col bg-[#f0f2f5]">
          {activeTab !== 'import' && !showDispatcher && (
            <div className="p-4 bg-white border-b border-gray-200 shrink-0 flex flex-wrap gap-3 items-center justify-between">
              <div className="flex gap-2">
                {['All', 'Viaria', 'Edificios'].map((sector) => (
                  <button
                    key={sector}
                    onClick={() => setSelectedSector(sector as any)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${selectedSector === sector
                      ? 'bg-[#008069] text-white border-[#008069]'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-[#008069]'
                      }`}
                  >
                    {sector === 'All' ? 'Todos' : sector}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar afiliado..."
                  className="pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-full focus:ring-1 focus:ring-[#008069] outline-none w-64"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4 md:p-6">
            {activeTab === 'contacts' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-white p-4 rounded-xl border shadow-sm">
                  <p className="text-sm font-bold text-gray-700">Afiliados registrados: {filteredContacts.length}</p>
                  <div className="flex gap-2">
                    <button onClick={() => handleCopy('phones')} className="p-2 text-gray-600 hover:bg-gray-50 border rounded-lg transition-colors" title="Copiar Teléfonos"><Smartphone size={18} /></button>
                    <button onClick={() => handleCopy('csv')} className="p-2 text-gray-600 hover:bg-gray-50 border rounded-lg transition-colors" title="Exportar CSV"><FileText size={18} /></button>
                  </div>
                </div>

                {copyFeedback && <div className="bg-gray-800 text-white text-center py-2 rounded-lg text-xs font-bold animate-in fade-in">{copyFeedback}</div>}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredContacts.map(c => (
                    <div key={c.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between hover:border-[#008069] transition-all group">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-[#008069] font-bold">
                          {c.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 text-sm">{c.name}</p>
                          <p className="text-xs text-gray-500">{c.phone}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => onStartChat(c)}
                          className="p-2 text-[#008069] hover:bg-green-50 rounded-lg transition-colors"
                          title="Abrir Chat"
                        >
                          <MessageSquare size={18} />
                        </button>
                        <button onClick={() => handleDeleteContact(c.id)} className="p-2 text-red-300 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'import' && (
              <div className="max-w-2xl mx-auto space-y-6">
                <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
                  <h3 className="text-blue-800 font-bold mb-2 flex items-center gap-2"><Upload size={18} /> Importación Masiva</h3>
                  <p className="text-sm text-blue-700 leading-relaxed">Pega listas de teléfonos y nombres. El sistema ignorará duplicados automáticamente.</p>
                </div>
                <textarea
                  className="w-full h-64 p-5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#008069] outline-none font-mono text-sm bg-white shadow-inner"
                  placeholder="Juan Garcia 600111222&#10;Maria Lopez +34600333444..."
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                ></textarea>
                <button onClick={handleImportContacts} className="w-full py-4 bg-[#008069] text-white rounded-xl font-bold hover:bg-[#006c59] transition-all shadow-lg flex justify-center items-center gap-2">
                  <Plus size={20} /> Procesar lista
                </button>
              </div>
            )}

            {activeTab === 'broadcast' && !showDispatcher && (
              <div className="flex flex-col h-full space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <h3 className="text-sm font-bold text-gray-800 mb-4 uppercase tracking-widest">Plataformas de Envío</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { id: 'internal', label: 'App (Historial)', sub: 'Visibilidad en el panel', color: '#008069' },
                      { id: 'whatsapp', label: 'WhatsApp', sub: 'Meta Cloud API', color: '#25D366' },
                      { id: 'telegram', label: 'Telegram', sub: 'Telegram Bot API', color: '#0088cc' }
                    ].map(p => (
                      <label key={p.id} className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${platforms[p.id as keyof typeof platforms] ? 'border-[#008069] bg-green-50' : 'border-gray-100 bg-white hover:border-gray-200'}`}>
                        <input type="checkbox" checked={platforms[p.id as keyof typeof platforms]} onChange={(e) => setPlatforms({ ...platforms, [p.id]: e.target.checked })} className="w-5 h-5 accent-[#008069]" />
                        <div>
                          <p className="font-bold text-sm" style={{ color: p.color }}>{p.label}</p>
                          <p className="text-[10px] text-gray-500">{p.sub}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex-1 flex flex-col bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex justify-between items-center mb-3">
                    <label className="text-sm font-bold text-gray-800 uppercase tracking-widest">Contenido del Comunicado</label>
                    <button
                      onClick={handleDraft}
                      disabled={!broadcastMsg.trim() || isDrafting}
                      className={`flex items-center gap-1 text-xs font-bold text-purple-600 hover:bg-purple-50 px-2 py-1 rounded transition-colors ${!broadcastMsg.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {isDrafting ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
                      Mejorar con IA
                    </button>
                  </div>
                  <textarea
                    className="flex-1 p-5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#008069] outline-none resize-none mb-4 text-sm leading-relaxed"
                    placeholder="Escriba aquí el mensaje para los afiliados..."
                    value={broadcastMsg}
                    onChange={(e) => setBroadcastMsg(e.target.value)}
                  ></textarea>
                  <button onClick={handlePrepareBroadcast} disabled={!broadcastMsg.trim() || filteredContacts.length === 0} className="w-full py-4 bg-[#008069] text-white rounded-xl font-bold hover:bg-[#006c59] disabled:bg-gray-300 transition-all shadow-lg flex justify-center items-center gap-2">
                    <Send size={20} /> Ejecutar Difusión Real
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'broadcast' && showDispatcher && (
              <div className="h-full flex flex-col space-y-6">
                <div className="flex justify-between items-center bg-green-50 p-6 rounded-xl border border-green-200 animate-in slide-in-from-top">
                  <div>
                    <h3 className="font-bold text-green-800 flex items-center gap-2 text-lg"><CheckCircle size={22} /> Difusión en curso</h3>
                    <p className="text-sm text-green-700">El proceso se está ejecutando según los límites de la API de Meta y Telegram.</p>
                  </div>
                  <button onClick={() => { setShowDispatcher(false); setBroadcastMsg(''); onClose(); }} className="px-6 py-2 bg-green-800 text-white rounded-lg font-bold text-sm hover:bg-green-900 shadow-md">Finalizar Sesión</button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3">
                  {filteredContacts.map(contact => (
                    <div key={contact.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
                      <div>
                        <p className="font-bold text-gray-900">{contact.name}</p>
                        <div className="flex gap-2 items-center mt-1">
                          {platforms.whatsapp && <span className="w-2 h-2 rounded-full bg-green-500"></span>}
                          {platforms.telegram && <span className="w-2 h-2 rounded-full bg-blue-500"></span>}
                          <span className="text-[10px] text-gray-400 font-mono uppercase">Enviando...</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {platforms.whatsapp && (
                          <button onClick={() => openWhatsApp(contact.phone, broadcastMsg)} className="p-2 bg-[#25D366] text-white rounded-lg hover:scale-110 transition-transform"><MessageCircle size={18} /></button>
                        )}
                        {platforms.telegram && (
                          <button onClick={() => openTelegram(contact.telegramUser, broadcastMsg)} disabled={!contact.telegramUser} className="p-2 bg-[#0088cc] text-white rounded-lg hover:scale-110 transition-transform disabled:opacity-30"><Plane size={18} /></button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactToolsModal;
