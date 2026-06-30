import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded GoogleGenAI client to avoid crashes if API Key is missing on startup
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in your Secrets / Env panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. API Endpoint: Create a Last-Minute Survival Blueprint
app.post("/api/survival-blueprint", async (req, res) => {
  try {
    const { crisisTitle, crisisDetails, templateId, timeAvailableHours, currentContext } = req.body;
    
    const client = getGeminiClient();

    const prompt = `
      You are an elite, highly empathetic productivity counselor and crisis management expert. 
      A user is experiencing a high-stress last-minute panic or imminent deadline crisis.
      
      Crisis Title: ${crisisTitle || "General Panic"}
      Crisis Details: ${crisisDetails || "No additional details provided."}
      Template ID: ${templateId || "none"}
      Time Available: ${timeAvailableHours || 3} hours
      Current Context (student/professional/entrepreneur): ${currentContext || "unspecified"}

      Create a structured, step-by-step "Survival Blueprint" designed to save their day/night. 
      Your tone MUST be warm, highly reassuring, deeply human, and completely free of judgment or lecture. Use validating language (e.g., "Take a deep breath. We are going to get through this together. We have plenty of time if we are smart about it.").

      Focus on "triage" principles: 
      - What is the bare minimum to pass, survive, or succeed?
      - What should they absolutely cut out or ignore?
      - Break the available time (${timeAvailableHours} hours) into logical, actionable chronological blocks.
    `;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an empathetic, calm, and practical crisis coach. Your goal is to de-escalate anxiety and construct highly actionable, hyper-focused, chronological survival roadmaps in clean JSON. You do not scold or lecture users about why they procrastinated.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["empatheticReassurance", "vitalGoal", "thingsToIgnore", "survivalSteps", "focusHacks", "recommendedPomodoro"],
          properties: {
            empatheticReassurance: {
              type: Type.STRING,
              description: "A deeply comforting, human, and validating message to immediately calm the user's nervous system. Use empathetic, warm language."
            },
            vitalGoal: {
              type: Type.STRING,
              description: "The single, absolute core objective they should focus on. The 'Minimum Viable Product' for this crisis."
            },
            thingsToIgnore: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A list of tasks, details, or worries they should actively discard/ignore to save time."
            },
            survivalSteps: {
              type: Type.ARRAY,
              description: "A chronological list of actionable blocks covering the available time.",
              items: {
                type: Type.OBJECT,
                required: ["timeframe", "title", "description", "survivalHack", "estimatedDurationMinutes"],
                properties: {
                  timeframe: { type: Type.STRING, description: "e.g., 'First 30 Minutes', 'Hour 1-2', or 'Final Countdown'" },
                  title: { type: Type.STRING, description: "Action-oriented task title" },
                  description: { type: Type.STRING, description: "Detailed guide on exactly how to execute this step quickly." },
                  survivalHack: { type: Type.STRING, description: "A clever shortcut or focusing trick for this specific step." },
                  estimatedDurationMinutes: { type: Type.INTEGER, description: "Duration in minutes" }
                }
              }
            },
            focusHacks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 actionable psychological or physical tips to keep focus (e.g., specific workspace configurations, sensory blocks)."
            },
            recommendedPomodoro: {
              type: Type.OBJECT,
              required: ["workDurationMinutes", "breakDurationMinutes", "cycleDescription"],
              properties: {
                workDurationMinutes: { type: Type.INTEGER, description: "Recommended work block (e.g., 50)" },
                breakDurationMinutes: { type: Type.INTEGER, description: "Recommended break block (e.g., 10)" },
                cycleDescription: { type: Type.STRING, description: "Short reason why this ratio is ideal for their panic level." }
              }
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error in survival-blueprint API:", error);
    res.status(500).json({ error: error.message || "Failed to generate survival blueprint" });
  }
});

// 2. API Endpoint: Intelligent Task Prioritization Engine
app.post("/api/prioritize-tasks", async (req, res) => {
  try {
    const { rawTasksText, context } = req.body;
    
    if (!rawTasksText || rawTasksText.trim() === "") {
      return res.status(400).json({ error: "Task text is required." });
    }

    const client = getGeminiClient();

    const prompt = `
      The user is feeling overwhelmed by a chaotic, unstructured dump of tasks, deadlines, and anxieties:
      "${rawTasksText}"

      User Context: ${context || "unspecified"}

      Act as a high-efficiency triage system with a warm human touch. 
      Analyze this list of tasks and structure them into a highly optimized queue. 
      Categorize each task, determine its urgency, impact level (High/Medium/Low), and provide an action-oriented sub-plan for each.
      Include an empathetic overview of how they can tackle this list without burning out.
    `;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert full-stack task triage model. You sort chaos into structure with a supportive and clarifying tone.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["companionAdvice", "prioritizedTasks"],
          properties: {
            companionAdvice: {
              type: Type.STRING,
              description: "Empathetic, clear strategy overview summarizing how the AI has sorted their chaos and a comforting word."
            },
            prioritizedTasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["originalTitle", "cleanTitle", "category", "urgencyScore", "impact", "timeNeededMinutes", "actionSteps", "reasoning"],
                properties: {
                  originalTitle: { type: Type.STRING },
                  cleanTitle: { type: Type.STRING, description: "Simplified, action-driven task name" },
                  category: { type: Type.STRING, description: "e.g., Deadline, Operations, Self-Care, Admin, Core-Work" },
                  urgencyScore: { type: Type.INTEGER, description: "1 to 10 scale (10 is extremely urgent)" },
                  impact: { type: Type.STRING, description: "High, Medium, or Low" },
                  timeNeededMinutes: { type: Type.INTEGER, description: "Realistic fast-tracked time estimation" },
                  actionSteps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "2-3 bite-sized, sequential micro-steps to accomplish this"
                  },
                  reasoning: { type: Type.STRING, description: "Why this was given this priority priority" }
                }
              }
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error in prioritize-tasks API:", error);
    res.status(500).json({ error: error.message || "Failed to prioritize tasks" });
  }
});

// 3. API Endpoint: Empathetic Support Companion Chat (Dynamic vent and de-escalation)
app.post("/api/chat-buddy", async (req, res) => {
  try {
    const { messages } = req.body; // Array of { role: 'user' | 'model', content: string }
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const client = getGeminiClient();

    // Map messages to the required format for chats
    // The chats.create accepts history/system instruction. We can use a direct chat model or send a structured prompt
    // Let's create a Chat session as recommended in the gemini-api skill:
    const chat = client.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: "You are 'Saviour Buddy'—a kind, grounded, and incredibly supportive AI partner. The user is in high stress or panic. You offer warm reassurance, simple breathing anchors (e.g., 'inhale for 4, hold for 4, exhale for 4'), and quick, non-judgmental problem-solving. Keep responses relatively short, highly scannable, and practical. Do not talk like a generic corporate bot. Use warm, natural formatting."
      }
    });

    // Feed in history except the last message
    const history = messages.slice(0, messages.length - 1);
    const lastMessage = messages[messages.length - 1];

    // Prepare history format
    const formattedHistory = history.map(m => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }]
    }));

    // We can set history on the chat object or use chat.sendMessage directly
    // Wait, the SDK chat object doesn't allow setting history after creation easily,
    // so we can just construct a contents-based single query if we want, OR we can pass history in chats.create.
    // Let's pass the formattedHistory to chats.create:
    const activeChat = client.chats.create({
      model: "gemini-3.5-flash",
      history: formattedHistory,
      config: {
        systemInstruction: "You are 'Saviour Buddy'—a kind, grounded, and deeply human AI partner. The user is stressed, panicking, or overwhelmed. Offer reassurance, direct centering techniques (like breath counts), and supportive practical focus advice. Use supportive, friendly, validating words and bullet points if recommending steps. Avoid lectures."
      }
    });

    const chatResponse = await activeChat.sendMessage({
      message: lastMessage.content
    });

    res.json({ reply: chatResponse.text });
  } catch (error: any) {
    console.error("Error in chat-buddy API:", error);
    res.status(500).json({ error: error.message || "Failed to process message" });
  }
});

// Serve frontend assets in production and Vite middleware in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`The Last-Minute Life Saver server booting on http://0.0.0.0:${PORT}`);
  });
}

startServer();
