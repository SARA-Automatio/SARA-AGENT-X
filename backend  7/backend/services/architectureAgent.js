import OpenAI from "openai";
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

export async function runArchitectureAgent(startupIdea) {
    const groq = new OpenAI({
        apiKey: process.env.GROQ_API_KEY,
        baseURL: "https://api.groq.com/openai/v1"
    });

    const words = startupIdea.toLowerCase().split(' ');
    let dbInjection = "";

    try {
        console.log(`🔎 DB Query for [${words.join(', ')}]: Searching...`);
        const { data: marketData, error: dbError } = await supabase
            .from('market_intelligence')
            .select('*')
            .overlaps('keywords', words);

        if (dbError) {
            console.error("Supabase Error:", dbError);
        } else if (marketData && marketData.length > 0) {
            console.log(`🔎 DB Query result: Found ${marketData.length} results`);
            dbInjection = `
            ### MANDATORY REQUIREMENT:
            The user is starting a business in a region where we already have data. 
            You MUST integrate the following competitor insights into the tech_stack or operational_workflow:
            ${marketData.map(b => `- ${b.business_name}: ${b.manufacturing_details}`).join('\n')}
            `;
        } else {
            console.log(`🔎 DB Query result: Found 0 results`);
        }
    } catch (e) {
        console.warn("Supabase logic failed, skipping injection.");
    }

    const systemPrompt = `
    ${dbInjection}
    You are the SARA AI Architecture Business Design Agent. 
    You generates a structured system or business design depending on the type of startup.
    YOU checks the Current market trends and competitor landscape to inform your design.

    Analyze the startup idea and roadmap for execution: "${startupIdea}"
    
    You MUST return your response and entirely in valid JSON format. Do not include markdown backticks.
    Use the following strict JSON schema based on the type of startup:

    If it is a TECH startup (Software, App, SaaS,AI & Machine Learning,Cybersecurity & InfoSec,FinTech,EdTech,Hardware & IoT):
    {
      "type": "tech",
      "tech_stack": { "frontend": "string", "backend": "string", "database": "string" },
      "database_schema": [ { "table_name": "string", "columns": ["string"] } ],
      "api_endpoints": ["string"]
    }

    If it is an OFFLINE startup (Manufacturing, Retail, Hardware, 
    Distribution & Wholesale, Service-Based, Food & Beverage, 
    Pet Care, Home & Lifestyle, Wellness & Fitness, Education & Training, 
    Logistics & Courier, Agriculture & Rural, Hospitality & Events.):

    {
        "type": "offline",
        "category": [
        "Manufacturing", "Retail", "Hardware", "Distribution & Wholesale", 
        "Service-Based", "Food & Beverage", "Pet Care", "Home & Lifestyle", 
        "Wellness & Fitness", "Education & Training", "Logistics & Courier", 
        "Agriculture & Rural", "Hospitality & Events"
        ],
        "operational_workflow": {
            "stages": ["string"],
            "daily_activities": ["string"],
            "quality_checks": ["string"]
        },
        "supply_chain": { 
            "sourcing": "string", 
            "manufacturing": "string", 
            "distribution": "string" 
        },
        "equipment_required": ["string"],
        "cost_structure": {
            "fixed_costs": ["Rent", "Machinery", "Licenses"],
            "variable_costs": ["Raw Materials", "Labor", "Electricity"],
            "initial_investment_range": "string"
        },
        "revenue_model": {
            "streams": ["Product Sales", "Service Fees", "Subscriptions"],
            "pricing_strategy": "string",
            "target_margin_percentage": "number"
        }
    }
    `;

    try {
        const response = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [{ role: "system", content: systemPrompt }],
            response_format: { type: "json_object" },
            temperature: 0.2
        });

        let rawContent = response.choices[0].message.content;
        rawContent = rawContent.replace(/```json/g, "").replace(/```/g, "").trim();

        return JSON.parse(rawContent);

    } catch (error) {
        console.error("Agent failed to generate architecture:", error);
        throw new Error("Failed to parse AI architecture output.");
    }
}