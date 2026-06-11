import React, { useState, useRef } from "react";
import { Loader2, ImageIcon, Download, Trash2, Sparkles, X } from "lucide-react";

interface ImagenGenerada {
    id: string;
    prompt: string;
    src: string;          // data URL lista para <img>
    mimeType: string;
    texto?: string | null;
    fecha: string;
}

const Burrito_Img: React.FC = () => {
    const [prompt, setPrompt] = useState("");
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [imagenes, setImagenes] = useState<ImagenGenerada[]>([]);
    const [imagenZoom, setImagenZoom] = useState<ImagenGenerada | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleGenerar = async () => {
        if (!prompt.trim() || cargando) return;
        setError(null);
        setCargando(true);

        try {
            const response = await fetch("http://localhost:3002/generate-image", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: prompt.trim() }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.details ?? data.error ?? "Error desconocido");
            }

            const dataUrl = `data:${data.mimeType};base64,${data.image}`;

            const nueva: ImagenGenerada = {
                id: Date.now().toString(),
                prompt: prompt.trim(),
                src: dataUrl,
                mimeType: data.mimeType,
                texto: data.text,
                fecha: new Date().toLocaleString("es-MX", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                }),
            };

            setImagenes((prev) => [nueva, ...prev]);
            setPrompt("");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Error al generar imagen");
        } finally {
            setCargando(false);
        }
    };

    const handleDescargar = (img: ImagenGenerada) => {
        const a = document.createElement("a");
        a.href = img.src;
        const ext = img.mimeType.split("/")[1] ?? "png";
        a.download = `gemini-img-${img.id}.${ext}`;
        a.click();
    };

    const handleEliminar = (id: string) => {
        setImagenes((prev) => prev.filter((img) => img.id !== id));
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleGenerar();
        }
    };

    return (
        <section className="relative flex flex-col items-center min-h-screen w-full bg-gray-950 text-white overflow-x-hidden">

            {/* ── Header ─────────────────────────────────────────────────────── */}
            <header className="w-full max-w-4xl px-6 pt-10 pb-4 flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-purple-600/20 border border-purple-500/30">
                    <Sparkles className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        Generador de Imágenes
                        <span className="ml-2 text-xs font-semibold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full">
                            Gemini Image Gen
                        </span>
                    </h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Describe una imagen y Gemini la creará para ti
                    </p>
                </div>
                <div className="ml-auto flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <span className="text-xs text-slate-500">Online</span>
                </div>
            </header>

            {/* ── Prompt Input ────────────────────────────────────────────────── */}
            <div className="w-full max-w-4xl px-6 mb-8">
                <div className="relative rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl focus-within:border-purple-500/60 transition-colors">
                    <textarea
                        ref={textareaRef}
                        rows={3}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Describe la imagen que quieres generar... (Enter para enviar)"
                        disabled={cargando}
                        className="w-full bg-transparent resize-none px-5 pt-4 pb-14 text-slate-100 placeholder-slate-600 text-base outline-none leading-relaxed disabled:opacity-50"
                    />

                    {/* Barra inferior del input */}
                    <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-4 pb-3">
                        <span className="text-xs text-slate-600">
                            {prompt.length} caracteres · Shift+Enter = salto de línea
                        </span>
                        <button
                            onClick={handleGenerar}
                            disabled={cargando || !prompt.trim()}
                            className="flex items-center gap-2 px-5 py-2 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-semibold text-sm rounded-xl transition-all shadow-lg shadow-purple-900/30"
                        >
                            {cargando ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Generando...
                                </>
                            ) : (
                                <>
                                    <ImageIcon className="w-4 h-4" />
                                    Generar
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="mt-3 flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl">
                        <X className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>{error}</span>
                    </div>
                )}
            </div>

            {/* ── Skeleton de carga ───────────────────────────────────────────── */}
            {cargando && (
                <div className="w-full max-w-4xl px-6 mb-8">
                    <div className="rounded-2xl bg-slate-900 border border-slate-700 overflow-hidden animate-pulse">
                        <div className="aspect-square max-h-80 w-full bg-slate-800 flex flex-col items-center justify-center gap-3">
                            <Loader2 className="w-10 h-10 text-purple-500 animate-spin" />
                            <p className="text-slate-500 text-sm">Gemini está creando tu imagen...</p>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Galería de imágenes ─────────────────────────────────────────── */}
            {imagenes.length > 0 && (
                <div className="w-full max-w-4xl px-6 pb-16">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                        <ImageIcon className="w-4 h-4" />
                        Imágenes generadas ({imagenes.length})
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {imagenes.map((img) => (
                            <div
                                key={img.id}
                                className="group rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl hover:border-purple-500/40 transition-all duration-300"
                            >
                                {/* Imagen */}
                                <div
                                    className="relative cursor-zoom-in overflow-hidden"
                                    onClick={() => setImagenZoom(img)}
                                >
                                    <img
                                        src={img.src}
                                        alt={img.prompt}
                                        className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                                        <span className="text-xs text-white font-medium">
                                            Clic para ampliar
                                        </span>
                                    </div>
                                </div>

                                {/* Footer de la tarjeta */}
                                <div className="p-4 space-y-2">
                                    <p className="text-sm text-slate-300 line-clamp-2 leading-relaxed">
                                        "{img.prompt}"
                                    </p>
                                    {img.texto && (
                                        <p className="text-xs text-slate-500 italic line-clamp-2">
                                            {img.texto}
                                        </p>
                                    )}
                                    <div className="flex items-center justify-between pt-1">
                                        <span className="text-[10px] text-slate-600">{img.fecha}</span>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleDescargar(img)}
                                                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-purple-400 transition-colors px-2 py-1 rounded-lg hover:bg-purple-500/10"
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                                Descargar
                                            </button>
                                            <button
                                                onClick={() => handleEliminar(img.id)}
                                                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-400 transition-colors px-2 py-1 rounded-lg hover:bg-red-500/10"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                                Borrar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── Estado vacío ────────────────────────────────────────────────── */}
            {imagenes.length === 0 && !cargando && (
                <div className="flex flex-col items-center justify-center flex-1 text-slate-700 gap-4 pb-24">
                    <div className="w-20 h-20 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center">
                        <ImageIcon className="w-10 h-10 text-slate-700" />
                    </div>
                    <div className="text-center">
                        <p className="font-semibold text-slate-600">No hay imágenes aún</p>
                        <p className="text-sm text-slate-700 mt-1">Escribe un prompt arriba y presiona Generar</p>
                    </div>
                </div>
            )}

            {/* ── Modal Zoom ──────────────────────────────────────────────────── */}
            {imagenZoom && (
                <div
                    className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-6"
                    onClick={() => setImagenZoom(null)}
                >
                    <button
                        className="absolute top-5 right-5 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                        onClick={() => setImagenZoom(null)}
                    >
                        <X className="w-6 h-6 text-white" />
                    </button>

                    <div
                        className="max-w-3xl w-full space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={imagenZoom.src}
                            alt={imagenZoom.prompt}
                            className="w-full rounded-2xl shadow-2xl"
                        />
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-300 italic max-w-lg">
                                "{imagenZoom.prompt}"
                            </p>
                            <button
                                onClick={() => handleDescargar(imagenZoom)}
                                className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold rounded-xl transition-colors"
                            >
                                <Download className="w-4 h-4" />
                                Descargar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};

export default Burrito_Img;