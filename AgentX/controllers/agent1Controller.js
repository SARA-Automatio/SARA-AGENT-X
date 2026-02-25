// ============================================
// SARA AI — Agent 1 Controller (Idea Analysis)
// ============================================

const { generateIdeaReport, reanalyzeIdea } = require('../services/groqService');
const { getSession, updateSession, addToHistory, SessionStatus } = require('../services/sessionService');

/**
 * POST /api/agent1/analyze
 * Body: { sessionId: string, answers?: string[] }
 *
 * Generates the Idea Analysis Report.
 * - If session has questions (GATHERING_INFO), user must provide answers.
 * - If session is ANALYSIS_READY, report is generated directly.
 */
async function analyze(req, res, next) {
    try {
        const { sessionId, answers } = req.body;

        if (!sessionId) {
            return res.status(400).json({ success: false, error: 'sessionId is required.' });
        }

        const session = getSession(sessionId);
        if (!session) {
            return res.status(404).json({ success: false, error: 'Session not found.' });
        }

        // If we were gathering info, answers are required
        if (session.status === SessionStatus.GATHERING_INFO) {
            if (!answers || !Array.isArray(answers) || answers.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'Answers are required. Please provide answers to the questions.',
                    questions: session.questions,
                });
            }

            // Save answers
            updateSession(sessionId, { userAnswers: answers });
            addToHistory(sessionId, 'user', `Answers: ${answers.join(', ')}`);
        }

        // Generate report
        const updatedSession = getSession(sessionId);
        const report = await generateIdeaReport(updatedSession.idea, updatedSession.userAnswers);

        // Save report and update status
        updateSession(sessionId, {
            status: SessionStatus.ANALYSIS_DONE,
            agent1Report: report,
        });
        addToHistory(sessionId, 'agent', `Generated Idea Analysis Report`);

        return res.json({
            success: true,
            sessionId,
            report,
            message: 'Idea Analysis Report generated. Review and then either approve (POST /api/agent1/approve) or re-analyze (POST /api/agent1/feedback).',
        });
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/agent1/feedback
 * Body: { sessionId: string, feedback: string }
 *
 * Re-analyze the idea based on user feedback.
 * Uses sliding window history for context.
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

        if (!session.agent1Report) {
            return res.status(400).json({
                success: false,
                error: 'No report exists yet. Generate a report first with POST /api/agent1/analyze.',
            });
        }

        // Add feedback to history
        addToHistory(sessionId, 'user', `Feedback: ${userFeedback.trim()}`);

        // Re-analyze with sliding window context
        const updatedSession = getSession(sessionId);
        const newReport = await reanalyzeIdea(
            session.agent1Report,
            userFeedback.trim(),
            updatedSession.history
        );

        // Update report
        updateSession(sessionId, {
            status: SessionStatus.ANALYSIS_DONE,
            agent1Report: newReport,
        });
        addToHistory(sessionId, 'agent', 'Re-generated Idea Analysis Report based on feedback');

        return res.json({
            success: true,
            sessionId,
            report: newReport,
            message: 'Report re-generated. Review and approve or provide more feedback.',
        });
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/agent1/approve
 * Body: { sessionId: string }
 *
 * Approve Agent 1's report and mark session ready for Agent 2.
 */
async function approve(req, res, next) {
    try {
        const { sessionId } = req.body;

        if (!sessionId) {
            return res.status(400).json({ success: false, error: 'sessionId is required.' });
        }

        const session = getSession(sessionId);
        if (!session) {
            return res.status(404).json({ success: false, error: 'Session not found.' });
        }

        if (!session.agent1Report) {
            return res.status(400).json({
                success: false,
                error: 'No report to approve. Generate a report first.',
            });
        }

        // Mark as approved
        updateSession(sessionId, { status: SessionStatus.AGENT1_APPROVED });
        addToHistory(sessionId, 'agent', 'Idea Analysis Report APPROVED by user');

        return res.json({
            success: true,
            sessionId,
            status: SessionStatus.AGENT1_APPROVED,
            message: 'Idea Analysis Report approved! Now call POST /api/agent2/plan to generate the execution plan.',
        });
    } catch (error) {
        next(error);
    }
}

module.exports = { analyze, feedback, approve };
