import { TelegramConfig } from '../types';

export const getTelegramConfig = (): TelegramConfig | null => {
  return { botToken: 'SERVER_MANAGED' };
};

export const saveTelegramConfig = (config: TelegramConfig) => {
  console.warn("La configuración ahora se gestiona en el servidor (.env)");
};

export const sendTelegramMessage = async (chatId: string, text: string, type: 'text' | 'image' = 'text'): Promise<boolean> => {
  const token = localStorage.getItem('atrm_token');
  if (!token) throw new Error("No estás autenticado");

  try {
    const body: any = {
      chatId: chatId,
      text: text,
      type: type
    };

    if (type === 'image') {
      body.mediaUrl = text;
      body.text = '';
    }

    const response = await fetch('/api/send/telegram', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Error enviando mensaje');
    }

    return true;
  } catch (error: any) {
    console.error("Error envío Telegram:", error);
    throw error;
  }
};