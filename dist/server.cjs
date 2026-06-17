var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json());
var aiClient = null;
function getGenAI() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is not configured or is using the default placeholder in environment variables.");
    }
    aiClient = new import_genai.GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiClient;
}
app.post("/api/gemini/coach", async (req, res) => {
  try {
    const { prompt, history } = req.body;
    if (!prompt) {
      res.status(400).json({ error: "Prompt is required" });
      return;
    }
    let resultText = "";
    try {
      const ai = getGenAI();
      const systemInstruction = `You are a legendary creative developer, mathematical physicist, and WebGL fluid dynamics expert. 
Your job is to answer questions about WebGL shaders, GPU rendering, and Navier-Stokes equations (Advection, Jacobi pressure, Curl vorticity confinement) in a simple, beginner-friendly manner.
Use humble, literal human terms. Write short markdown responses. Avoid over-complicated vocabulary.
Also, help the user troubleshoot console errors they paste (e.g., black screens, shader compilation warnings, canvas sizing lag, WebGL context lost warnings).
Always wrap code snippets in standard markdown codeblocks. 
Keep explanations under 3 compact paragraphs and use bullet points for lists.`;
      const contentsList = [];
      if (history && Array.isArray(history)) {
        history.forEach((h) => {
          contentsList.push({
            role: h.role,
            parts: [{ text: h.text }]
          });
        });
      }
      contentsList.push({
        role: "user",
        parts: [{ text: prompt }]
      });
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contentsList,
        config: {
          systemInstruction,
          temperature: 0.7
        }
      });
      resultText = response.text || "I was unable to formulate a code answer at this time.";
    } catch (genAIError) {
      console.warn("GenAI API Error. Falling back to offline guide replies:", genAIError.message);
      if (prompt.toLowerCase().includes("black") || prompt.toLowerCase().includes("solid")) {
        resultText = `### WebGL Black Screen Pitfall & Fixes

When integrating the fluid simulation, a black screen usually boils down to three common mistakes:

1. **Size Mismatch**: A canvas size of 0x0 forces WebGL to draw zero-width vectors. Ensure the canvas styling includes width and height declarations (e.g., \`width: 100vw; height: 100vh;\`).
2. **Missing Floating-Point Textures**: The shader requires \`OES_texture_half_float\` or \`OES_texture_float_linear\`. If your system lacks hardware float texture reading support, WebGL fails to parse. Double-check your device's graphic cards.
3. **Blend Mode & Z-index**: If your canvas is rendering, but behind page containers, it will be invisible. Set \`z-index: 9999\` and \`mix-blend-mode: screen\` in the styling!`;
      } else if (prompt.toLowerCase().includes("delay") || prompt.toLowerCase().includes("fade") || prompt.toLowerCase().includes("linger")) {
        resultText = `### Adjusting Density & Linger Rates

In the configurations, the fading out of the smoke color is dictated by the **density dissipation** rate:

* **Fast Dissipation** (\`DENSITY_DISSIPATION: 0.95\`): The smoke evaporates almost instantly, leaving a brief, sharp cursor trail. Best for highly active action buttons!
* **Slow Dissipation** (\`DENSITY_DISSIPATION: 0.995\`): The smoke behaves like heavy fog, lingering on screen for several seconds, swirling under continuous mouse inputs.

Adjust this parameter in your hook or preset config mapping!`;
      } else {
        resultText = `### Fluid Physics Guide

Hi! It looks like our AI API Key is not fully active yet, but I can still explain!

* **Advection**: Moves densities along velocity vectors. We use bilinear interpolation in shaders for smooth curves.
* **Jacobi Solvers**: Forces the fluid to be incompressible (no clustering pixels).
* **Vorticity Confinement**: Re-injects microscopic curls to form swirly eddies/smoke tails.

Check your \`.env\` secrets panel for the \`GEMINI_API_KEY\` to enable my full-scale chat response logic!`;
      }
    }
    res.json({ reply: resultText });
  } catch (error) {
    console.error("General Coach Router Error:", error);
    res.status(500).json({ error: error.message });
  }
});
async function startServer() {
  app.get("/api/healthAlert", (req, res) => {
    res.json({ status: "active", platform: "aistudio" });
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smoke Cursor server listening on http://localhost:${PORT}`);
  });
}
startServer();
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
//# sourceMappingURL=server.cjs.map
