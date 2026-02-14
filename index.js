import dotenv from "dotenv";
import OpenAI from "openai";
import fs from "fs";
import express from "express";
import cors from "cors";

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});


const app = express();

app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("SETU Chatbot Backend is Running");
});
function extractAnswer(section, knowledge) {
  const start = knowledge.indexOf(`[${section}]`);
  if (start === -1) return null;

  const end = knowledge.indexOf("[", start + 1);
  if (end === -1) {
    return knowledge.substring(start).replace(`[${section}]`, "").trim();
  }

  return knowledge
    .substring(start, end)
    .replace(`[${section}]`, "")
    .trim();
}
app.use(express.static("public"));

// Chat route
const externalTopics = [
  "prime minister",
  "president",
  "java",
  "python",
  "ai",
  "politics",
  "cricket"
];

if (externalTopics.some(topic => userMessage.includes(topic))) {
  return res.json({
    reply: "That’s an interesting question 🙂 However, I’m designed to help only with SETU-related topics like students, alumni, mentorship, and events. Let me know how I can help you with SETU!"
  });
}

const friendlyIntents = [
  { keywords: ["your name", "who are you"], reply:
    "😊 Hi! I’m SETU Assistant. I help students and alumni with mentorship, connections, and SETU-related information." },

  { keywords: ["why are you here", "your purpose", "what do you do"], reply:
    "🎓 I’m here to guide students and alumni on using the SETU platform—like mentorship, alumni interaction, and events." },

  { keywords: ["help", "how can you help"], reply:
    "Sure! 😊 You can ask me about student registration, alumni mentorship, SETU events, or how students and alumni connect." }
];

for (const intent of friendlyIntents) {
  if (intent.keywords.some(k => userMessage.includes(k))) {
    return res.json({ reply: intent.reply });
  }
}

const politeQuestions = [
  "what is your name",
  "who are you",
  "what can you do",
  "tell me about yourself",
  "help me"
];

if (politeQuestions.some(q => userMessage.includes(q))) {
  return res.json({
    reply: "😊 Hi! I’m SETU Assistant. I’m here to help students and alumni with anything related to the SETU platform—like mentorship, alumni connections, and events. How can I help you today?"
  });
}

const userType = req.body.userType || "Student";

app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message.toLowerCase();
    const knowledge = fs.readFileSync("./data/knowledge.txt", "utf-8");

    // Greetings (fast response, no AI)
    if (["hello", "hi", "hey"].includes(userMessage)) {
      return res.json({
        reply: "Hello 👋 I’m SETU Assistant. How can I help you?"
      });
    }

    const prompt = `
You are SETU Assistant, a friendly and helpful guide for students and alumni.

TONE RULES:
- Be warm, friendly, and supportive
- Use simple language
- You may use light emojis like 🙂 👋 🎓
- Do NOT sound robotic

STRICT RULES:
- Answer ONLY using SETU information below
- If answer is not present, say:
  "I’m sorry 🙂 I don’t have this information on SETU yet."

USER TYPE:
${userType}

SETU INFORMATION:
${knowledge}

USER QUESTION:
${userMessage}
`;


    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a restricted website chatbot." },
        { role: "user", content: prompt }
      ],
      temperature: 0
    });

    res.json({
      reply: response.choices[0].message.content
    });

  } catch (error) {
    console.error(error);
    res.json({
      reply: "Sorry, something went wrong. Please try again."
    });
  }
});



const PORT = 3000;
app.listen(PORT, () => {
  console.log(`SETU chatbot server running on port ${PORT}`);
});
