import React, { useState, useEffect } from 'react';
import { Download, X, Share } from 'lucide-react';

const InstallPrompt: React.FC = () => {
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [showIOSPrompt, setShowIOSPrompt] = useState(false);
    const [isIOS, setIsIOS] = useState(false);

    useEffect(() => {
        // Detectar iOS
        const isIosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
        setIsIOS(isIosDevice);

        // Detectar si ya está instalada (standalone)
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;

        if (isIosDevice && !isStandalone) {
            // Mostrar prompt iOS solo si no se ha cerrado antes en esta sesión
            if (!sessionStorage.getItem('iosPromptClosed')) {
                setShowIOSPrompt(true);
            }
        }

        // Manejar evento de instalación (Android/Desktop)
        const handler = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e);
        };

        window.addEventListener('beforeinstallprompt', handler);

        return () => {
            window.removeEventListener('beforeinstallprompt', handler);
        };
    }, []);

    const handleInstallClick = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            setDeferredPrompt(null);
        }
    };

    const closeIOSPrompt = () => {
        setShowIOSPrompt(false);
        sessionStorage.setItem('iosPromptClosed', 'true');
    };

    if (!deferredPrompt && !showIOSPrompt) return null;

    return (
        <div className="fixed bottom-4 left-4 right-4 z-50 animate-in slide-in-from-bottom-4 duration-500">
            {deferredPrompt && (
                <div className="bg-[#008069] text-white p-4 rounded-xl shadow-2xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-lg">
                            <Download size={24} />
                        </div>
                        <div>
                            <p className="font-bold text-sm">Instalar App ATRM</p>
                            <p className="text-xs opacity-90">Acceso rápido y notificaciones</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setDeferredPrompt(null)} className="p-2 hover:bg-white/10 rounded-lg"><X size={20} /></button>
                        <button onClick={handleInstallClick} className="px-4 py-2 bg-white text-[#008069] font-bold text-xs rounded-lg shadow-sm">Instalar</button>
                    </div>
                </div>
            )}

            {showIOSPrompt && (
                <div className="bg-white text-gray-800 p-5 rounded-xl shadow-2xl border border-gray-200 relative">
                    <button onClick={closeIOSPrompt} className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"><X size={18} /></button>
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                            <img src="https://cdn-icons-png.flaticon.com/512/733/733585.png" className="w-10 h-10 rounded-lg shadow-sm" alt="Logo" />
                            <div>
                                <p className="font-bold text-sm">Instalar ATRM Conecta</p>
                                <p className="text-xs text-gray-500">Para recibir notificaciones en iPhone</p>
                            </div>
                        </div>
                        <div className="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <p className="flex items-center gap-2 mb-2">1. Pulsa el botón <Share size={14} className="text-blue-500" /> <strong>Compartir</strong> abajo.</p>
                            <p className="flex items-center gap-2">2. Selecciona <span className="font-bold border border-gray-300 px-1 rounded bg-white">+ Añadir a Inicio</span>.</p>
                        </div>
                    </div>
                    {/* Triángulo apuntando abajo (simulado) */}
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-b border-r border-gray-200"></div>
                </div>
            )}
        </div>
    );
};

export default InstallPrompt;
