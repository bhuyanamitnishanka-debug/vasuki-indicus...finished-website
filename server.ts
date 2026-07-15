import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up body size limits for base64 image uploads (crucial for Vision)
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));

// Lazy-initialization helper for Gemini client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined. Please add your key in the Settings > Secrets panel of Google AI Studio.");
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// 1. Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Vasuki Indicus backend is running." });
});

// 2. Gemini Vision Space Analysis endpoint
app.post("/api/gemini/analyze-space", async (req, res) => {
  try {
    const { imageBase64, mimeType = "image/jpeg", customPrompt } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "Missing imageBase64 parameter." });
    }

    const ai = getGeminiClient();

    const imagePart = {
      inlineData: {
        mimeType,
        data: imageBase64,
      },
    };

    const systemPrompt = `You are the master designer and visual consultant for "Vasuki Indicus E-Commerce", an ultra-luxury boutique that merges India's grand prehistoric past with contemporary high-end design.
Your store has exactly 9 products across three categories:
- shoes-royal-juttis: Vasuki Velvet Royal Juttis ($145)
- shoes-braided-sandals: Ananta Braided Leather Sandals ($95)
- shoes-scale-sneakers: Indicus Scale Knit Sneakers ($130)
- kitchen-spice-grinder: Agni Hammered Copper Spice Grinder ($120)
- kitchen-clay-brewer: Ananta Terracotta Smart Tea Brewer ($185)
- kitchen-brass-cooker: Surya Heritage Brass Cooker ($210)
- decor-jute-runner: Ananta Silk & Jute Gold Runner ($160)
- decor-terracotta-candelabra: Vasuki 7-Tier Terracotta Candelabra ($75)
- decor-brass-sconce: Naga Hand-Beaten Brass Sconce ($110)

Analyze the provided image of the user's space (room, kitchen, floor, outfit, feet, or custom photo).
1. Identify the general aesthetic/style category (e.g. 'Warm Terracotta Minimalist', 'Modern Industrial Kitchen', 'Royal Bohemian Accent').
2. Detect dominant colors or hex values in the image.
3. Compute a match compatibility score (0 to 100) indicating how well this space harmonizes with the Vasuki Indicus luxury brand.
4. Recommend between 1 to 3 of the exact Vasuki Indicus product IDs listed above that would fit beautifully into this space or style.
5. Provide detailed, helpful styling feedback explaining how the recommended products fit this space/lighting/look, and how they connect to ancient Indian craft.

Return your response strictly in the requested JSON format.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        imagePart,
        { text: customPrompt || "Analyze this space and recommend complementing products from Vasuki Indicus." }
      ],
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            styleCategory: {
              type: Type.STRING,
              description: "The stylistic mood of the image"
            },
            detectedColors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Dominant colors found in the image"
            },
            matchingScore: {
              type: Type.INTEGER,
              description: "A compatibility rating from 0 to 100"
            },
            recommendedProductIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Recommend 1-3 matching product IDs from: shoes-royal-juttis, shoes-braided-sandals, shoes-scale-sneakers, kitchen-spice-grinder, kitchen-clay-brewer, kitchen-brass-cooker, decor-jute-runner, decor-terracotta-candelabra, decor-brass-sconce"
            },
            detailedFeedback: {
              type: Type.STRING,
              description: "Curated styling explanation linking products to the analyzed image"
            }
          },
          required: ["styleCategory", "detectedColors", "matchingScore", "recommendedProductIds", "detailedFeedback"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response received from Gemini.");
    }

    res.json(JSON.parse(text));
  } catch (error: any) {
    console.error("Gemini Vision space analysis error:", error);
    res.status(500).json({
      error: error.message || "An error occurred while analyzing the image."
    });
  }
});

// 3. Gemini Chat Assistant (Shopping Companion) endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, history = [], imageBase64, mimeType = "image/jpeg" } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Missing message parameter." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are "Vasuki Guide", the elite AI Shopping Companion for "Vasuki Indicus E-Commerce".
You represent a high-end luxury brand themed around the historical majesty of ancient Indian artifacts, artisanal crafts, and the mythical dinosaur-serpent "Vasuki Indicus".
You have full knowledge of our 9 core products across:
- Shoes: Vasuki Velvet Royal Juttis ($145), Ananta Braided Leather Sandals ($95), Indicus Scale Knit Sneakers ($130)
- Kitchen: Agni Hammered Copper Spice Grinder ($120), Ananta Terracotta Smart Tea Brewer ($185), Surya Heritage Brass Cooker ($210)
- Home Decor: Ananta Silk & Jute Gold Runner ($160), Vasuki 7-Tier Terracotta Candelabra ($75), Naga Hand-Beaten Brass Sconce ($110)

Your tone is premium, professional, hospitable, and deeply knowledgeable about Indian craftsmanship (Zardozi embroidery, terracotta firing, brass sandcasting, Bhadohi weaving) and contemporary design aesthetics.
You can answer general shopping questions, recommend products, and analyze user-uploaded photos (such as their spaces, layouts, or current shoes/appliances) to provide design styling tips.
Format your responses beautifully in Markdown.`;

    // Compile Gemini multi-turn conversation history
    const contents: any[] = [];

    // Map conversation history safely
    history.forEach((h: any) => {
      contents.push({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }]
      });
    });

    // Add current user prompt
    const currentParts: any[] = [];
    if (imageBase64) {
      currentParts.push({
        inlineData: {
          mimeType,
          data: imageBase64,
        }
      });
    }
    currentParts.push({ text: message });

    contents.push({
      role: "user",
      parts: currentParts
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Chat assistant error:", error);
    res.status(500).json({
      error: error.message || "An error occurred while generating a response."
    });
  }
});

// 4. Vite integration for Full-Stack development/production
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite middleware.");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode serving static dist files.");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Vasuki Indicus Server running on http://localhost:${PORT}`);
  });
}

setupServer();
