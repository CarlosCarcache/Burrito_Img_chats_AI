import express from "express";
import cors from "cors";
import { generateText, experimental_generateImage as generateImage } from "ai";
import { google } from "@ai-sdk/google";
import { createVertex } from "@ai-sdk/google-vertex";
import dotenv from "dotenv";

dotenv.config();

const API_KEY = process.env.GOOGLR_BURRITO_AI_API_KEY;
console.log("API Key starts with:", API_KEY?.substring(0, 5));

const vertex = createVertex({
    apiKey: API_KEY,
});

const app = express();
app.use(cors());
app.use(express.json());

// ─── Endpoint: Chat de texto ─────────────────────────────────────────────────
app.post("/chat", async (req, res) => {
    try {
        const { prompt } = req.body;

        const { text } = await generateText({
            model: google("gemini-2.0-flash"),
            prompt,
        });

        res.json({ text });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error generando respuesta con Gemini",
            details: error instanceof Error ? error.message : String(error),
        });
    }
});

// ─── Endpoint: Generación de Imágenes con Imagen 4 (Vertex AI) ───────────────────────────
app.post("/generate-image", async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt || typeof prompt !== "string") {
            res.status(400).json({ error: "Se requiere un prompt válido." });
            return;
        }

        const { image } = await generateImage({
            model: vertex.image("imagen-4.0-generate-001"),
            prompt: prompt.trim(),
            aspectRatio: "1:1",
        });

        res.json({
            image: image.base64,
            mimeType: "image/png",
        });

    } catch (error) {
        console.error("Error generando imagen:", error);
        res.status(500).json({
            error: "Error generando imagen con Vertex AI",
            details: error instanceof Error ? error.message : String(error),
        });
    }
});

// ─────────────────────────────────────────────────────────────────────────────
app.listen(3002, () => {
    console.log(" Servidor Burrito funcionando en http://localhost:3002");
    console.log("   POST /chat          → Chat de texto (Gemini 2.0 Flash)");
    console.log("   POST /generate-image → Generación de imágenes (Imagen 3)");
});
