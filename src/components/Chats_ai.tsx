import React from 'react';
import { useState, useEffect, useRef } from "react";
import { Loader2, Check, User, Bot, History, Save, Trash2, Plus, X, Menu } from "lucide-react";

interface Mensaje {
    rol: "user" | "ia";
    texto: string;
}

interface ChatGuardado {
    id: string;
    nombre: string;
    mensajes: Mensaje[];
    fecha: string;
}

const Chats_ai: React.FC = () => {

    const [input, setInput] = useState("");
    const [mensajes, setMensajes] = useState<Mensaje[]>([]);
    const [cargando, setCargando] = useState(false);
    const [chatsGuardados, setChatsGuardados] = useState<ChatGuardado[]>([]);
    const [sidebarAbierta, setSidebarAbierta] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Cargar chats desde localStorage al iniciar
    useEffect(() => {
        const guardados = localStorage.getItem("chats_astro_ai");
        if (guardados) {
            setChatsGuardados(JSON.parse(guardados));
        }
    }, []);

    // Guardar chats en localStorage cuando cambien
    useEffect(() => {
        if (chatsGuardados.length > 0) {
            localStorage.setItem("chats_astro_ai", JSON.stringify(chatsGuardados));
        }
    }, [chatsGuardados]);

    // Auto-scroll al fondo cuando hay mensajes nuevos
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [mensajes, cargando]);

    const guardarChatActual = () => {
        if (mensajes.length === 0) return;

        const nombreSugerido = mensajes[0].texto.substring(0, 20) + "...";
        const nuevoChat: ChatGuardado = {
            id: Date.now().toString(),
            nombre: nombreSugerido,
            mensajes: [...mensajes],
            fecha: new Date().toLocaleDateString()
        };

        setChatsGuardados(prev => [nuevoChat, ...prev]);
        alert("Chat guardado con éxito");
    };

    const cargarChat = (chat: ChatGuardado) => {
        setMensajes(chat.mensajes);
        setSidebarAbierta(false);
    };

    const nuevoChat = () => {
        setMensajes([]);
        setSidebarAbierta(false);
    };

    const eliminarChat = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const filtrados = chatsGuardados.filter(c => c.id !== id);
        setChatsGuardados(filtrados);
        localStorage.setItem("chats_astro_ai", JSON.stringify(filtrados));
    };
    const handleGenerar = async () => {
        if (!input.trim()) return;

        const nuevoMensajeUsuario: Mensaje = { rol: "user", texto: input };
        setMensajes(prev => [...prev, nuevoMensajeUsuario]);
        setCargando(true);
        const promptParaEnviar = input; // Capturar el input antes de borrarlo
        setInput("");

        try {
            const response = await fetch("http://localhost:3001/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: promptParaEnviar })
            });

            const data = await response.json();
            const nuevoMensajeIA: Mensaje = { rol: "ia", texto: data.text };
            setMensajes(prev => [...prev, nuevoMensajeIA]);
        } catch (error) {
            console.error("Error:", error);
            setMensajes(prev => [...prev, { rol: "ia", texto: "Hubo un error al generar la respuesta." }]);
        } finally {
            setCargando(false);
        }
    };

    const items = [
        {
            iconGat: "fa-solid fa-cat-space",
            iconbtnchat: "fa-solid fa-comet"
        }
    ]

    return (
        <section className="relative flex justify-center items-center h-screen w-full bg-gray-900 text-white overflow-hidden capitalize">

            {/* Botón para abrir historial */}
            <button
                onClick={() => setSidebarAbierta(true)}
                className="absolute top-6 right-6 p-3 bg-slate-800 rounded-full border border-slate-700 hover:bg-slate-700 transition-colors z-20"
            >
                <History className="w-6 h-6 text-blue-400" />
            </button>

            <div className="flex flex-col items-center justify-between gap-6 w-full h-full max-w-2xl py-6 px-4">

                {/* Header con acciones */}
                <div className="w-full flex justify-between items-center border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                        <h2 className="text-xl font-bold tracking-tight text-slate-200">
                            Chat AI Api 3.1
                            <span className="text-blue-500 text-sm">
                                Flash-Lite-preuba-chats <i className={`${items[0].iconGat} text-pink-500 text-xl`}></i>
                            </span>
                        </h2>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={nuevoChat}
                            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold transition-all border border-slate-700"
                        >
                            <Plus className="w-4 h-4" /> Nuevo
                        </button>
                        <button
                            onClick={guardarChatActual}
                            disabled={mensajes.length === 0}
                            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded-lg text-xs font-bold transition-all border border-blue-500/30 disabled:opacity-30"
                        >
                            <Save className="w-4 h-4" /> Guardar
                        </button>
                    </div>
                </div>

                {/* Contenedor de mensajes con Scroll */}
                <div
                    ref={scrollRef}
                    className="w-full flex-1 overflow-y-auto pr-2 space-y-6 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent"
                >
                    {mensajes.length === 0 && !cargando && (
                        <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50 italic">
                            <Bot className="w-12 h-12 mb-2" />
                            <p>¿En qué puedo ayudarte hoy?</p>
                        </div>
                    )}

                    {mensajes.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex flex-col gap-2 w-full animate-in fade-in slide-in-from-bottom-2 ${msg.rol === 'user' ? 'items-end' : 'items-start'}`}
                        >
                            <div className={`flex items-center gap-2 mb-1 ${msg.rol === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                {msg.rol === 'user' ? (
                                    <User className="w-4 h-4 text-blue-400" />
                                ) : (
                                    <Bot className="w-4 h-4 text-green-400" />
                                )}
                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                                    {msg.rol === 'user' ? 'Tú' : 'Gemini'}
                                </span>
                            </div>

                            <div className={`relative px-5 py-3 rounded-2xl max-w-[85%] shadow-lg border ${msg.rol === 'user'
                                ? 'bg-blue-600/20 border-blue-500/30 text-blue-50'
                                : 'bg-slate-800 border-slate-700 text-slate-200'
                                }`}>
                                <p className="text-base leading-relaxed whitespace-pre-wrap">{msg.texto}</p>
                            </div>
                        </div>
                    ))}

                    {cargando && (
                        <div className="flex flex-col items-start gap-2 animate-pulse">
                            <div className="flex items-center gap-2">
                                <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Burrito_IA está pensando...</span>
                            </div>
                            <div className="bg-slate-800 border border-slate-700 px-5 py-3 rounded-2xl w-24 h-10 flex items-center justify-center">
                                <div className="flex gap-1">
                                    <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce"></div>
                                    <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                    <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex justify-center items-center w-full h-20 rounded-full bg-slate-800 p-4 space-x-4 shadow-2xl border border-slate-700">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="¿En qué estás pensando?"
                        className="flex-1 bg-transparent px-4 outline-none text-yellow-100 font-light text-lg"
                        onKeyDown={(e) => e.key === 'Enter' && handleGenerar()}
                    />

                    <button
                        onClick={handleGenerar}
                        disabled={cargando}
                        className="p-4 w-14 h-14 bg-blue-600 rounded-full text-white hover:bg-blue-500 transition-all flex items-center justify-center disabled:bg-slate-800"
                    >
                        {cargando ? <Loader2 className="animate-spin" /> : <i className={`${items[0].iconbtnchat} text-pink-500 text-3xl`}></i>}
                    </button>
                </div>
            </div>

            {/* Sidebar de Chats Guardados */}
            <div className={`fixed top-0 right-0 h-full w-80 bg-slate-900 border-l border-slate-800 shadow-2xl transition-transform duration-300 ease-in-out z-30 ${sidebarAbierta ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="p-6 h-full flex flex-col">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-xl font-bold flex items-center gap-2">
                            <History className="text-blue-400" /> Historial
                        </h3>
                        <button onClick={() => setSidebarAbierta(false)} className="p-1 hover:bg-slate-800 rounded">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-3">
                        {chatsGuardados.length === 0 ? (
                            <p className="text-center text-slate-500 text-sm py-10">No hay chats guardados</p>
                        ) : (
                            chatsGuardados.map(chat => (
                                <div
                                    key={chat.id}
                                    onClick={() => cargarChat(chat)}
                                    className="group p-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-blue-500/50 rounded-xl cursor-pointer transition-all"
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-semibold text-slate-200 text-sm mb-1 truncate w-44">{chat.nombre}</p>
                                            <p className="text-[10px] text-slate-500">{chat.fecha} • {chat.mensajes.length} msgs</p>
                                        </div>
                                        <button
                                            onClick={(e) => eliminarChat(chat.id, e)}
                                            className="p-1.5 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Overlay */}
            {sidebarAbierta && (
                <div
                    onClick={() => setSidebarAbierta(false)}
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-20"
                ></div>
            )}
        </section>
    );
};

export default Chats_ai;