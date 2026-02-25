// ============================================
// SARA AI — Groq Service (ALL AI Functions)
// ============================================

const Groq = require('groq-sdk');
const {
    GATEKEEPER_PROMPT,
    QUESTION_GENERATOR_PROMPT,
    IDEA_ANALYSIS_PROMPT,
    PLANNING_AGENT_PROMPT,
} = require('../config/prompts');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ---- Model Assignments ----
const FAST_MODEL = 'llama-3.3-70b-versatile';            // Gatekeeper: extreme speed
const REASONING_MODEL = 'moonshotai/kimi-k2-instruct-0905'; // Agents: deep reasoning

// ============================================
// Helper: Safe JSON Extraction
// ============================================

/**
 * Strips markdown code blocks (```json ... ```) and backticks,
 * then parses JSON safely. Groq models often wrap JSON in markdown.
 *
 * @param {string} text - Raw text from Groq API response
 * @returns {object} Parsed JSON object
 */
function extractJson(text) {
    let cleaned = text.trim();

    // Remove markdown code block wrappers: ```json ... ``` or ``` ... ```
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '');

    // Remove any leading/trailing backticks that aren't part of a block
    cleaned = cleaned.replace(/^`+|`+$/g, '');

    cleaned = cleaned.trim();

    try {
        return JSON.parse(cleaned);
    } catch (err) {
        console.error('[extractJson] Failed to parse:', cleaned.substring(0, 200));
        throw new Error('Failed to parse AI response as JSON.');
    }
}

// ============================================
// Error Handler
// ============================================

function parseGroqError(error) {
    if (error.status === 429) {
        const err = new Error(
            'Groq API rate limit hit. Please wait a moment and try again.'
        );
        err.statusCode = 429;
        return err;
    }
    if (error.status === 401) {
        const err = new Error('Invalid Groq API key. Check your .env file.');
        err.statusCode = 401;
        return err;
    }
    return new Error(error.message || 'AI service error. Please try again.');
}

// ============================================
// 1. Intent Classification (Gatekeeper)
// ============================================

/**
 * Classify user intent using Groq (Llama 3.3 70B — ultra fast).
 * @param {string} userMessage
 * @returns {Promise<{intent: string, reply: string|null}>}
 */
async function classifyIntent(userMessage) {
    try {
        const chatCompletion = await groq.chat.completions.create({
            model: FAST_MODEL,
            messages: [
                { role: 'system', content: GATEKEEPER_PROMPT },
                { role: 'user', content: userMessage },
            ],
            temperature: 0.3,
            max_tokens: 300,
            response_format: { type: 'json_object' },
        });

        const rawResponse = chatCompletion.choices[0]?.message?.content?.trim();
        console.log('[GroqService] Intent raw:', rawResponse);

        const parsed = extractJson(rawResponse);

        if (!parsed.intent || !['chat', 'idea'].includes(parsed.intent)) {
            console.warn('[GroqService] Invalid intent, defaulting to chat');
            return { intent: 'chat', reply: "I'm SARA AI! Tell me your startup idea and I'll help you analyze and plan it." };
        }

        return { intent: parsed.intent, reply: parsed.reply || null };
    } catch (error) {
        console.error('[GroqService] classifyIntent error:', error.message);
        return {
            intent: 'chat',
            reply: "Sorry, I had a hiccup! Could you please rephrase that? If you have a startup idea, just tell me about it!",
        };
    }
}

// ============================================
// 2. Agent 1 — Phase 1: Question Generator
// ============================================

/**
 * Check if idea has enough detail; if not, generate 3 targeted questions.
 * @param {string} idea
 * @returns {Promise<{status: string, questions: string[]}>}
 */
async function generateQuestions(idea) {
    try {
        const chatCompletion = await groq.chat.completions.create({
            model: REASONING_MODEL,
            messages: [
                { role: 'system', content: QUESTION_GENERATOR_PROMPT },
                { role: 'user', content: idea },
            ],
            temperature: 0.4,
            max_tokens: 500,
            response_format: { type: 'json_object' },
        });

        const rawText = chatCompletion.choices[0]?.message?.content?.trim();
        console.log('[GroqService] Questions raw:', rawText);

        const parsed = extractJson(rawText);
        return {
            status: parsed.status || 'needs_info',
            questions: parsed.questions || [],
        };
    } catch (error) {
        console.error('[GroqService] generateQuestions error:', error);
        throw parseGroqError(error);
    }
}

// ============================================
// 3. Agent 1 — Phase 2: Idea Analysis Report
// ============================================

/**
 * Generate the Idea Analysis Report based on idea + user answers.
 * @param {string} idea
 * @param {string[]} answers
 * @returns {Promise<string>} Markdown report
 */
async function generateIdeaReport(idea, answers = []) {
    try {
        let userContent = `Startup Idea: ${idea}`;
        if (answers.length > 0) {
            userContent += `\n\nUser's Additional Details:\n${answers.map((a, i) => `${i + 1}. ${a}`).join('\n')}`;
        }

        const chatCompletion = await groq.chat.completions.create({
            model: REASONING_MODEL,
            messages: [
                { role: 'system', content: IDEA_ANALYSIS_PROMPT },
                { role: 'user', content: userContent },
            ],
            temperature: 0.5,
            max_tokens: 2000,
        });

        const report = chatCompletion.choices[0]?.message?.content?.trim();
        console.log('[GroqService] Report generated, length:', report.length);
        return report;
    } catch (error) {
        console.error('[GroqService] generateIdeaReport error:', error.message);
        throw parseGroqError(error);
    }
}

// ============================================
// 4. Agent 1 — Re-analyze (Feedback Loop)
// ============================================

/**
 * Re-analyze idea based on user feedback. Uses sliding window history.
 * @param {string} previousReport
 * @param {string} feedback
 * @param {Array} history - Sliding window of last 3-4 interactions
 * @returns {Promise<string>} Updated Markdown report
 */
async function reanalyzeIdea(previousReport, feedback, history = []) {
    try {
        let context = 'CONVERSATION CONTEXT:\n';
        history.forEach((entry) => {
            context += `[${entry.role.toUpperCase()}]: ${entry.content}\n`;
        });

        const userContent = `${context}
PREVIOUS REPORT:
${previousReport}

USER FEEDBACK:
${feedback}

Please regenerate the Idea Analysis Report incorporating the user's feedback. Keep the same markdown format with the same headings.`;

        const chatCompletion = await groq.chat.completions.create({
            model: REASONING_MODEL,
            messages: [
                { role: 'system', content: IDEA_ANALYSIS_PROMPT },
                { role: 'user', content: userContent },
            ],
            temperature: 0.5,
            max_tokens: 2000,
        });

        const report = chatCompletion.choices[0]?.message?.content?.trim();
        console.log('[GroqService] Re-analysis done, length:', report.length);
        return report;
    } catch (error) {
        console.error('[GroqService] reanalyzeIdea error:', error.message);
        throw parseGroqError(error);
    }
}

// ============================================
// 5. Agent 2 — Plan Generator
// ============================================

/**
 * Generate an execution plan based on the approved Agent 1 report.
 * @param {string} approvedReport
 * @returns {Promise<string>} Markdown execution plan
 */
async function generatePlan(approvedReport) {
    try {
        const userContent = `Here is the approved Idea Analysis Report. Create the execution plan based on this:\n\n${approvedReport}`;

        const chatCompletion = await groq.chat.completions.create({
            model: REASONING_MODEL,
            messages: [
                { role: 'system', content: PLANNING_AGENT_PROMPT },
                { role: 'user', content: userContent },
            ],
            temperature: 0.5,
            max_tokens: 3000,
        });

        const plan = chatCompletion.choices[0]?.message?.content?.trim();
        console.log('[GroqService] Plan generated, length:', plan.length);
        return plan;
    } catch (error) {
        console.error('[GroqService] generatePlan error:', error.message);
        throw parseGroqError(error);
    }
}

// ============================================
// 6. Agent 2 — Re-plan (Feedback Loop)
// ============================================

/**
 * Re-generate the plan based on user feedback. Uses sliding window history.
 * @param {string} previousPlan
 * @param {string} feedback
 * @param {Array} history
 * @returns {Promise<string>} Updated Markdown plan
 */
async function replanPlan(previousPlan, feedback, history = []) {
    try {
        let context = 'CONVERSATION CONTEXT:\n';
        history.forEach((entry) => {
            context += `[${entry.role.toUpperCase()}]: ${entry.content}\n`;
        });

        const userContent = `${context}
PREVIOUS PLAN:
${previousPlan}

USER FEEDBACK:
${feedback}

Please regenerate the Execution Plan incorporating the user's feedback. Keep the same markdown format with the same headings.`;

        const chatCompletion = await groq.chat.completions.create({
            model: REASONING_MODEL,
            messages: [
                { role: 'system', content: PLANNING_AGENT_PROMPT },
                { role: 'user', content: userContent },
            ],
            temperature: 0.5,
            max_tokens: 3000,
        });

        const plan = chatCompletion.choices[0]?.message?.content?.trim();
        console.log('[GroqService] Re-plan done, length:', plan.length);
        return plan;
    } catch (error) {
        console.error('[GroqService] replanPlan error:', error.message);
        throw parseGroqError(error);
    }
}

module.exports = {
    classifyIntent,
    generateQuestions,
    generateIdeaReport,
    reanalyzeIdea,
    generatePlan,
    replanPlan,
};
