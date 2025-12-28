import { WhatsAppConfig } from '../types';

export const getWhatsAppConfig = (): WhatsAppConfig | null => {
  return { phoneNumberId: 'SERVER_MANAGED', accessToken: 'SERVER_MANAGED' };
};

export const saveWhatsAppConfig = (config: WhatsAppConfig) => {
  console.warn("La configuración ahora se gestiona en el servidor (.env)");
};

export const sendWhatsAppMessage = async (to: string, text: string, type: 'text' | 'image' = 'text'): Promise<boolean> => {
  const token = localStorage.getItem('atrm_token');
  if (!token) throw new Error("No estás autenticado");

  // Limpiamos el número (solo dígitos)
  const cleanPhone = to.replace(/[^0-9]/g, '');

  try {
    const body: any = {
      to: cleanPhone,
      text: text,
      type: type
    };

    if (type === 'image') {
      body.mediaUrl = text; // Si es imagen, el 'text' es la URL
      body.text = ''; // Caption vacío por defecto
    }

    const response = await fetch('/api/send/whatsapp', {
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
    console.error("Error envío WhatsApp:", error);
    throw error;
  }
};
