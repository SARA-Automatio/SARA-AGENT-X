import OpenAI from "openai";
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

export async function runTaskAgent(architecture, userLocation) {
    const groq = new OpenAI({
        apiKey: process.env.GROQ_API_KEY,
        baseURL: "https://api.groq.com/openai/v1"
    });

    // 1. IMPROVED SEARCH: Use .contains() for array filtering
    const { data: contacts, error: dbError } = await supabase
        .from('market_intelligence')
        .select('*')
        .contains('keywords', [userLocation.toLowerCase()]);

    if (dbError) {
        console.error("🔎 Database Error Detail:", dbError.message);
    }

    // 2. DEBUG: Check your terminal!
    console.log(`🔎 Searching for vendors in: ${userLocation}. Found: ${contacts?.length || 0}`);
    if (contacts && contacts.length > 0) {
        console.log("🔎 Found vendors:", contacts.map(c => c.business_name).join(", "));
    }

    const contactContext = contacts?.length
        ? contacts.map(c => `BUSINESS_NAME: ${c.business_name}, PHONE: ${c.contact_info}, ADDR: ${c.address}`).join('\n')
        : "No specific local vendors found for this location.";

    const systemPrompt = `
    You are the SARA AI Anti-Gravity Task Agent. 
    Your mission is to convert a Business Architecture into a specific, executable "Action Manual".

    ARCHITECTURAL BLUEPRINT:
    ${JSON.stringify(architecture)}

    LOCAL PARTNER DIRECTORY (USE FOR SPECIFIC TASKS):
    ${contactContext}

    STRICT INSTRUCTIONS:
    1. GENERATE EXECUTABLE TASKS: You must include tasks like "Create Instagram/Social Media page", "Purchase specific equipment", "Set pricing structure", "Setup backend server", "Apply for licenses".
    2. USE LOCAL DATA: If the directory contains partners, create tasks for "Contact [Vendor Name] at [Address]" for "Purchasing [Products Sold]".
    3. INTEGRATE INSIGHTS: Use the "manufacturing_details" from the directory to inform the "how_to" steps for setup tasks.
    4. NO GENERALITIES: Every task must be a concrete action someone can do TODAY.
    5. VENDOR DETAILS: If a task involves a local partner, include the "vendor_details" object with keys: "name", "address", and "contact".

    Return the response as a JSON object.
    Output Schema:
    {
      "tasks": [
        {
          "title": "Specific Actionable Task",
          "description": "Why this matters now",
          "how_to": "1. Step one... 2. Step two... 3. Step three...",
          "category": "Setup/Marketing/Operations/Tech",
          "assignee": "Role",
          "due_date": "Timeline",
          "color": "#HEX",
          "vendor_details": { "name": "...", "address": "...", "contact": "..." } 
        }
      ]
    }
    `;

    try {
        const response = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [{ role: "system", content: systemPrompt }],
            response_format: { type: "json_object" },
            temperature: 0.4
        });

        let rawContent = response.choices[0].message.content;
        rawContent = rawContent.replace(/```json/g, "").replace(/```/g, "").trim();

        try {
            const result = JSON.parse(rawContent);
            console.log("🔎 Task Agent Success: Valid JSON generated.");
            return result;
        } catch (parseError) {
            console.error("🔎 JSON Parse Error:", parseError.message);
            console.error("🔎 Raw Content:", rawContent);
            throw parseError;
        }
    } catch (error) {
        console.error("Task Agent failed:", error.message);
        throw new Error(`Failed to generate actionable tasks: ${error.message}`);
    }
}