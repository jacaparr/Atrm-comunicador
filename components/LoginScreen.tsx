import React, { useState } from 'react';
import { ShieldCheck, Lock, ArrowRight, UserCog } from 'lucide-react';
import { Contact } from '../types';

interface LoginScreenProps {
  onLoginSuccess: () => void;
  contacts: Contact[];
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess, contacts }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('atrm_token', data.token);
        localStorage.setItem('atrm_user', data.username);
        onLoginSuccess();
      } else {
        setError(data.error || 'Error de autenticación');
      }
    } catch (err) {
      setError('Error de conexión con el servidor');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 p-4 font-sans relative overflow-hidden">

      <div className="absolute inset-0 z-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>

      {/* Login Card */}
      <div className="bg-white rounded-xl shadow-2xl z-10 w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">

        <div className="bg-[#008069] p-8 text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <ShieldCheck className="text-white h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-white">Panel de Gestión ATRM</h1>
          <p className="text-green-100 text-sm mt-2">Acceso exclusivo Delegados y Administración</p>
        </div>

        <div className="p-8">
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Usuario ID
              </label>
              <div className="relative">
                <UserCog className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-[#008069] focus:border-[#008069]"
                  placeholder="Ej: admin o administración"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                <input
                  type="password"
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-[#008069] focus:border-[#008069]"
                  placeholder="••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded animate-pulse">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !username}
              className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-bold text-white transition-all ${isLoading || !username
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-[#008069] hover:bg-[#006c59] shadow-lg'
                }`}
            >
              {isLoading ? 'Verificando...' : 'Acceder al Panel'} <ArrowRight size={16} />
            </button>
          </form>

          <div className="mt-6 text-center border-t pt-4">
            <p className="text-xs text-gray-400">
              Sistema seguro de gestión sindical. <br />
              Las acciones quedan registradas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;