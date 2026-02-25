// ============================================
// SARA AI — Chat Controller (Gatekeeper)
// ============================================

const { classifyIntent, generateQuestions } = require('../services/groqService');
const { createSession, updateSession, addToHistory, SessionStatus } = require('../services/sessionService');

/**
 * POST /api/chat
 * Body: { message: string }
 *
 * Flow:
 *   1. Classify intent via Groq (chat vs idea)
 *   2. If chat → return reply directly
 *   3. If idea → create session, trigger Agent 1 Phase 1, return session + questions/ready
 */
async function handleChat(req, res, next) {
    try {
        const { message } = req.body;

        if (!message || typeof message !== 'string' || message.trim().length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Message is required and must be a non-empty string.',
            });
        }

        const trimmed = message.trim();

        // Step 1: Intent Classification (Groq)
        const { intent, reply } = await classifyIntent(trimmed);

        // Step 2: If chat intent, return reply directly
        if (intent === 'chat') {
            return res.json({
                success: true,
                intent: 'chat',
                reply,
            });
        }

        // Step 3: It's a startup idea → create session + trigger Agent 1 Phase 1
        const session = createSession(trimmed);

        // Add to history
        addToHistory(session.id, 'user', trimmed);

        // Agent 1 Phase 1: Check if enough info, generate questions if needed
        const questionResult = await generateQuestions(trimmed);

        if (questionResult.status === 'needs_info' && questionResult.questions.length > 0) {
            // Need more info → store questions, return them
            updateSession(session.id, {
                status: SessionStatus.GATHERING_INFO,
                questions: questionResult.questions,
            });

            addToHistory(session.id, 'agent', `Asked questions: ${questionResult.questions.join(', ')}`);

            return res.json({
                success: true,
                intent: 'idea',
                sessionId: session.id,
                agent1: {
                    status: 'needs_info',
                    questions: questionResult.questions,
                },
            });
        }

        // Idea is detailed enough → mark ready for report generation
        updateSession(session.id, {
            status: SessionStatus.ANALYSIS_READY,
            questions: [],
        });

        return res.json({
            success: true,
            intent: 'idea',
            sessionId: session.id,
            agent1: {
                status: 'ready',
                questions: [],
                message: 'Your idea has enough detail! Call POST /api/agent1/analyze to generate the report.',
            },
        });
    } catch (error) {
        next(error);
    }
}

module.exports = { handleChat };
