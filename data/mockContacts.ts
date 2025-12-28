
import { Contact } from '../types';

export const MOCK_CONTACTS: Contact[] = [
  { id: 'admin-user', name: 'Usuario Administrador', phone: '621224717', telegramUser: 'admin_atrm', telegramChatId: '55667788', sector: 'Viaria', status: 'Activo' },
  { id: 'c1', name: 'Francisco García', phone: '+34 600 111 222', telegramUser: 'fran_garcia', telegramChatId: '12345678', sector: 'Viaria', status: 'Activo' },
  { id: 'c2', name: 'María Martínez', phone: '+34 600 333 444', sector: 'Edificios', status: 'Activo' },
  { id: 'c3', name: 'Antonio López', phone: '+34 610 555 666', telegramChatId: '98765432', sector: 'Viaria', status: 'Baja' },
  { id: 'c4', name: 'Lucía Sánchez', phone: '+34 620 777 888', telegramUser: 'lucia_sind', telegramChatId: '11223344', sector: 'Edificios', status: 'Activo' },
  { id: 'c5', name: 'José Pérez', phone: '+34 630 999 000', sector: 'Viaria', status: 'Activo' },
  { id: 'c6', name: 'Elena (Delegada)', phone: '+34 650 123 123', telegramUser: 'elena_delegada', telegramChatId: '88990011', sector: 'Viaria', status: 'Activo' },
  { id: 'c7', name: 'Manuel Rodríguez', phone: '+34 660 456 456', sector: 'Edificios', status: 'Pendiente' },
  { id: 'c8', name: 'Carmen Ruiz', phone: '+34 670 789 789', telegramChatId: '77665544', sector: 'Viaria', status: 'Activo' },
];
