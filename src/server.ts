import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import { MCPClient } from "./mcpClient.js";

dotenv.config();


const app = express();
app.use(cors());
app.use(bodyParser.json());

// Global client instance (keeps conversation memory)
const client = new MCPClient();


async function ensureClientInitialized() {
  if (!(client as any).agent) {
    const ok = await client.initialize();
    if (!ok) throw new Error("Failed to initialize MCPClient");
  }
}

// Chat endpoint for React frontend
app.post("/api/chat", async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    await ensureClientInitialized();

    // Your MCPClient returns a final string output
    const reply = await client.executeQuery(message);

    res.json({ reply });
  } catch (err) {
    console.error("❌ Chat error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Health check

// Health check
app.get("/api/health", async (req, res) => {
  try {
    await ensureClientInitialized();
    // getTools() is available after initialization
    const tools = await (client as any).client.getTools();
    res.json({
      status: "ok",
      tools: tools.map((t: any) => ({
        name: t.name,
      })),
    });
  } catch (err) {
    console.error("❌ Health check error:", err);
    res.status(500).json({ status: "error", error: "Failed to fetch tools" });
  }
});
const PORT = 4000;
app.listen(PORT, () => {
  console.log(`🚀 API server running at http://localhost:${PORT}`);
});
