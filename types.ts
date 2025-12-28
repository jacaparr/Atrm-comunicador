export interface User {
  id: string;
  name: string;
  avatar: string;
  role: 'member' | 'admin' | 'bot';
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
  isOwn: boolean;
  type: 'text' | 'image' | 'document';
  fileName?: string;
  status?: 'sent' | 'delivered' | 'read'; // WhatsApp status tracking
}

export interface ChatSession {
  id: string;
  name: string;
  avatar: string; // URL or placeholder
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  type: 'direct' | 'group' | 'bot' | 'broadcast';
  channel: 'app' | 'whatsapp' | 'telegram'; // NEW: Source channel
  botContext?: 'viaria' | 'edificios'; 
  messages: Message[];
  isOnline?: boolean;
  phoneNumber?: string; // For WhatsApp linking
  telegramChatId?: string; // For Telegram Bot messaging
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  date: string;
  imageUrl: string;
  category: 'Laboral' | 'Sindicato' | 'Urgente';
}

export interface DocumentResource {
  id: string;
  title: string;
  type: 'PDF' | 'DOC' | 'XLS';
  size: string;
  date: string;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  telegramUser?: string; // Username without @
  telegramChatId?: string; // Real chat ID for Bot
  sector: 'Viaria' | 'Edificios';
  status: 'Activo' | 'Baja' | 'Pendiente';
}

export interface WhatsAppConfig {
  phoneNumberId: string;
  accessToken: string;
  businessAccountId?: string;
}

export interface TelegramConfig {
  botToken: string;
}