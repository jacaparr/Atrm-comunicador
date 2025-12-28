import React, { useState } from 'react';
import { X, Users, Check, Search, UserPlus } from 'lucide-react';
import { Contact } from '../types';

interface CreateGroupModalProps {
  onClose: () => void;
  onCreate: (groupName: string, selectedContactIds: string[]) => void;
  contacts: Contact[];
}

const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ onClose, onCreate, contacts }) => {
  const [groupName, setGroupName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleContact = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleCreate = () => {
    if (!groupName.trim()) {
      alert('Por favor, indica un nombre para el grupo.');
      return;
    }
    if (selectedIds.size === 0) {
      alert('Debes seleccionar al menos un participante.');
      return;
    }
    onCreate(groupName, Array.from(selectedIds));
    onClose();
  };

  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm)
  );

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl overflow-hidden flex flex-col h-[80vh]">
        
        {/* Header */}
        <div className="bg-[#008069] p-4 flex justify-between items-center text-white shrink-0">
          <div className="flex items-center gap-2">
            <Users className="text-white" />
            <h2 className="text-lg font-semibold">Nuevo Grupo Sindical</h2>
          </div>
          <button onClick={onClose} className="hover:bg-white/20 rounded-full p-1 transition">
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col bg-[#f0f2f5] overflow-hidden">
          
          {/* Step 1: Group Name */}
          <div className="p-4 bg-white border-b border-gray-200 shrink-0">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
              Nombre del Grupo
            </label>
            <input
              type="text"
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:border-[#008069] focus:ring-1 focus:ring-[#008069] outline-none"
              placeholder="Ej: Turno Noche, Dudas Nóminas..."
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              autoFocus
            />
          </div>

          {/* Step 2: Select Contacts */}
          <div className="p-3 bg-gray-50 border-b border-gray-200 flex items-center">
            <Search size={16} className="text-gray-400 mr-2" />
            <input 
              type="text" 
              placeholder="Buscar afiliados para añadir..." 
              className="bg-transparent w-full text-sm outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            <div className="text-xs text-gray-500 mb-2 px-2 font-semibold">
              SELECCIONADOS: {selectedIds.size}
            </div>
            
            <div className="space-y-1">
              {filteredContacts.map(contact => {
                const isSelected = selectedIds.has(contact.id);
                return (
                  <div 
                    key={contact.id}
                    onClick={() => toggleContact(contact.id)}
                    className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors border ${
                      isSelected 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-white border-transparent hover:bg-gray-100'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded border flex items-center justify-center mr-3 transition-colors ${
                      isSelected ? 'bg-[#008069] border-[#008069]' : 'border-gray-300 bg-white'
                    }`}>
                      {isSelected && <Check size={12} className="text-white" />}
                    </div>
                    
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{contact.name}</div>
                      <div className="text-xs text-gray-500">{contact.phone} • {contact.sector}</div>
                    </div>
                  </div>
                );
              })}
              
              {filteredContacts.length === 0 && (
                <div className="text-center p-8 text-gray-400">
                  No se encontraron afiliados.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-gray-200 flex justify-end gap-3 shrink-0">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium transition"
          >
            Cancelar
          </button>
          <button 
            onClick={handleCreate}
            disabled={!groupName.trim() || selectedIds.size === 0}
            className={`px-4 py-2 rounded-lg text-sm font-bold text-white flex items-center gap-2 transition ${
              !groupName.trim() || selectedIds.size === 0
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-[#008069] hover:bg-[#006c59]'
            }`}
          >
            <UserPlus size={18} />
            Crear Grupo
          </button>
        </div>

      </div>
    </div>
  );
};

export default CreateGroupModal;