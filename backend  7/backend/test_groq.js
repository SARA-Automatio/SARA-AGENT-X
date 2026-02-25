import OpenAI from "openai";
import 'dotenv/config';

const groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
});

async function test() {
    try {
        const response = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [{ role: "user", content: "hi" }],
            response_format: { type: "json_object" }
        });
        console.log("Success:", response.choices[0].message.content);
    } catch (e) {
        console.error("Failed:", e.message);
        if (e.response) {
            console.error("Details:", await e.response.text());
        }
    }
}

test();
