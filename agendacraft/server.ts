import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import mammoth from "mammoth";
import dotenv from "dotenv";

dotenv.config();

// Initialize the Google GenAI SDK
// Using lazy initialization to handle missing key gracefully
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON payloads. Increase limit for base64 file payloads.
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API Route: Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API Route: Generate Meeting Agenda
  app.post("/api/agenda/generate", async (req, res) => {
    try {
      const {
        fileData, // base64 encoded string
        fileName,
        fileType,
        textNotes,
        duration = 60,
        meetingType = "General Sync",
        tone = "Professional",
        specialInstructions = ""
      } = req.body;

      let extractedText = "";
      let inlineDataPart: any = null;

      // 1. Process uploaded document if present
      if (fileData) {
        const buffer = Buffer.from(fileData, "base64");
        
        // Handle DOCX files using mammoth
        if (
          fileName?.endsWith(".docx") || 
          fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ) {
          try {
            const result = await mammoth.extractRawText({ buffer });
            extractedText = result.value;
          } catch (err: any) {
            console.error("Error parsing DOCX file:", err);
            return res.status(400).json({ error: `Failed to parse Word document: ${err.message}` });
          }
        } 
        // Handle plain text or markdown files
        else if (
          fileName?.endsWith(".txt") || 
          fileName?.endsWith(".md") || 
          fileType === "text/plain" || 
          fileType === "text/markdown"
        ) {
          extractedText = buffer.toString("utf-8");
        } 
        // Handle PDFs or Images directly via Gemini inlineData
        else if (
          fileType === "application/pdf" ||
          fileType?.startsWith("image/")
        ) {
          inlineDataPart = {
            inlineData: {
              data: fileData,
              mimeType: fileType
            }
          };
        } 
        else {
          return res.status(400).json({ 
            error: "Unsupported file type. Please upload a .docx, .pdf, .txt, .md file, or an image." 
          });
        }
      }

      // 2. Prepare content parts for Gemini
      const parts: any[] = [];

      if (inlineDataPart) {
        parts.push(inlineDataPart);
      }

      let textPrompt = `You are an elite, expert meeting facilitator and chief of staff. 
Your job is to craft a highly professional, realistic, and productive meeting agenda based on the provided document content, notes, and custom parameters.

Here are the user's meeting specifications:
- Meeting Type: ${meetingType}
- Target Duration: ${duration} minutes
- Agenda Tone/Vibe: ${tone}
${specialInstructions ? `- Special Facilitation Instructions: ${specialInstructions}` : ""}

`;

      if (extractedText) {
        textPrompt += `--- START OF DOCUMENT CONTENT ---\n${extractedText}\n--- END OF DOCUMENT CONTENT ---\n\n`;
      }

      if (textNotes) {
        textPrompt += `--- START OF ADDITIONAL NOTES ---\n${textNotes}\n--- END OF ADDITIONAL NOTES ---\n\n`;
      }

      textPrompt += `Please analyze the source materials above and construct a detailed meeting agenda. 
Make sure that the sum of 'timeAllocated' for all agenda items equals exactly ${duration} minutes. 
The agenda must feel modern, interactive, and structured logically (e.g., brief check-in/intro, core topics, feedback, action item review/wrap-up). 

For each agenda item:
1. Provide a realistic time allocation in minutes.
2. Provide a clear, actionable title.
3. Describe the objective or sub-points for that slot (actionable and concise).
4. Suggest a presenter or role (e.g., "Facilitator", "Product Lead", "All", "Presenter") based on the text context.

Also generate key action items based on decisions or goals in the document, and list 3-5 thought-provoking discussion questions to ask.`;

      parts.push({ text: textPrompt });

      // 3. Request Gemini to generate structured JSON agenda
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts },
        config: {
          systemInstruction: "You generate professional, structured meeting agendas in strict JSON format conforming to the provided responseSchema.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { 
                type: Type.STRING, 
                description: "Engaging and professional meeting title based on the content." 
              },
              goal: { 
                type: Type.STRING, 
                description: "A single sentence summary of the meeting's primary objective." 
              },
              duration: { 
                type: Type.INTEGER, 
                description: "Total duration of the meeting in minutes (must match requested duration)." 
              },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "A short unique ID string like 'item-1'." },
                    timeAllocated: { type: Type.INTEGER, description: "Time in minutes allocated for this specific slot." },
                    title: { type: Type.STRING, description: "Clear topic title." },
                    description: { type: Type.STRING, description: "Brief bulleted or clear paragraph of objectives, questions to cover, or details for this segment." },
                    presenter: { type: Type.STRING, description: "Suggested presenter role or name, e.g., 'Project Lead', 'All', 'Tech Lead'." }
                  },
                  required: ["id", "timeAllocated", "title", "description"]
                }
              },
              actionItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "Unique action ID like 'act-1'." },
                    task: { type: Type.STRING, description: "Concrete action item or task derived from the content." },
                    owner: { type: Type.STRING, description: "Suggested owner or role to drive this task." },
                    completed: { type: Type.BOOLEAN, description: "Should default to false." }
                  },
                  required: ["id", "task", "owner", "completed"]
                }
              },
              suggestedQuestions: {
                type: Type.ARRAY,
                items: { 
                  type: Type.STRING, 
                  description: "A facilitating question to spark healthy discussion during the meeting." 
                }
              }
            },
            required: ["title", "goal", "duration", "items", "actionItems", "suggestedQuestions"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response received from Gemini API");
      }

      // Parse JSON safely
      const agendaData = JSON.parse(responseText.trim());
      res.json(agendaData);

    } catch (error: any) {
      console.error("API Error generating agenda:", error);
      res.status(500).json({ 
        error: error.message || "An unexpected error occurred while compiling your agenda. Please check your credentials and try again." 
      });
    }
  });

  // Vite development vs. production static serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
