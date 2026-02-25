// ============================================
// SARA AI — Agent 2 Controller (Planning)
// ============================================

const { generatePlan, replanPlan } = require('../services/groqService');
const { getSession, updateSession, addToHistory, SessionStatus } = require('../services/sessionService');

/**
 * POST /api/agent2/plan
 * Body: { sessionId: string }
 *
 * Generate execution plan based on Agent 1's approved report.
 */
async function plan(req, res, next) {
    try {
        const { sessionId } = req.body;

        if (!sessionId) {
            return res.status(400).json({ success: false, error: 'sessionId is required.' });
        }

        const session = getSession(sessionId);
        if (!session) {
            return res.status(404).json({ success: false, error: 'Session not found.' });
        }

        if (session.status !== SessionStatus.AGENT1_APPROVED && session.status !== SessionStatus.PLANNING_DONE) {
            return res.status(400).json({
                success: false,
                error: `Agent 1 report must be approved first. Current status: ${session.status}`,
            });
        }

        if (!session.agent1Report) {
            return res.status(400).json({
                success: false,
                error: 'No approved Agent 1 report found in session.',
            });
        }

        // Generate plan
        const executionPlan = await generatePlan(session.agent1Report);

        // Save plan
        updateSession(sessionId, {
            status: SessionStatus.PLANNING_DONE,
            agent2Plan: executionPlan,
        });
        addToHistory(sessionId, 'agent', 'Generated Execution Plan');

        return res.json({
            success: true,
            sessionId,
            plan: executionPlan,
            message: 'Execution Plan generated. Review and then approve (POST /api/agent2/approve) or re-plan (POST /api/agent2/feedback).',
        });
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/agent2/feedback
 * Body: { sessionId: string, feedback: string }
 *
 * Re-generate the plan based on user feedback.
 */
async function feedback(req, res, next) {
    try {
        const { sessionId, feedback: userFeedback } = req.body;

        if (!sessionId) {
            return res.status(400).json({ success: false, error: 'sessionId is required.' });
        }
        if (!userFeedback || typeof userFeedback !== 'string' || userFeedback.trim().length === 0) {
            return res.status(400).json({ success: false, error: 'feedback is required and must be a non-empty string.' });
        }

        const session = getSession(sessionId);
        if (!session) {
            return res.status(404).json({ success: false, error: 'Session not found.' });
        }

        if (!session.agent2Plan) {
            return res.status(400).json({
                success: false,
                error: 'No plan exists yet. Generate a plan first with POST /api/agent2/plan.',
            });
        }

        // Add feedback to history
        addToHistory(sessionId, 'user', `Plan feedback: ${userFeedback.trim()}`);

        // Re-plan with sliding window context
        const updatedSession = getSession(sessionId);
        const newPlan = await replanPlan(
            session.agent2Plan,
            userFeedback.trim(),
            updatedSession.history
        );

        // Update plan
        updateSession(sessionId, {
            status: SessionStatus.PLANNING_DONE,
            agent2Plan: newPlan,
        });
        addToHistory(sessionId, 'agent', 'Re-generated Execution Plan based on feedback');

        return res.json({
            success: true,
            sessionId,
            plan: newPlan,
            message: 'Plan re-generated. Review and approve or provide more feedback.',
        });
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/agent2/approve
 * Body: { sessionId: string }
 *
 * Approve Agent 2's plan. Marks session as COMPLETED.
 */
async function approvePlan(req, res, next) {
    try {
        const { sessionId } = req.body;

        if (!sessionId) {
            return res.status(400).json({ success: false, error: 'sessionId is required.' });
        }

        const session = getSession(sessionId);
        if (!session) {
            return res.status(404).json({ success: false, error: 'Session not found.' });
        }

        if (!session.agent2Plan) {
            return res.status(400).json({
                success: false,
                error: 'No plan to approve. Generate a plan first.',
            });
        }

        // Mark as completed
        updateSession(sessionId, { status: SessionStatus.COMPLETED });
        addToHistory(sessionId, 'agent', 'Execution Plan APPROVED. Session COMPLETED.');

        return res.json({
            success: true,
            sessionId,
            status: SessionStatus.COMPLETED,
            message: 'Execution Plan approved! Session is now COMPLETED. 🎉',
            summary: {
                idea: session.idea,
                agent1Report: session.agent1Report,
                agent2Plan: session.agent2Plan,
            },
        });
    } catch (error) {
        next(error);
    }
}

module.exports = { plan, feedback, approve: approvePlan };
