// ============================================
// SARA AI — Session Service (File-based JSON)
// ============================================

const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const SESSIONS_FILE = path.join(__dirname, '..', 'data', 'sessions.json');

// Session status enum
const SessionStatus = {
    GATHERING_INFO: 'GATHERING_INFO',
    ANALYSIS_READY: 'ANALYSIS_READY',
    ANALYSIS_DONE: 'ANALYSIS_DONE',
    AGENT1_APPROVED: 'AGENT1_APPROVED',
    PLANNING_DONE: 'PLANNING_DONE',
    COMPLETED: 'COMPLETED',
};

// ---- Internal helpers ----

function _readSessions() {
    try {
        if (!fs.existsSync(SESSIONS_FILE)) {
            // Ensure data directory exists
            const dir = path.dirname(SESSIONS_FILE);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            fs.writeFileSync(SESSIONS_FILE, JSON.stringify({}, null, 2));
            return {};
        }
        const raw = fs.readFileSync(SESSIONS_FILE, 'utf-8');
        return JSON.parse(raw);
    } catch (err) {
        console.error('[SessionService] Error reading sessions:', err.message);
        return {};
    }
}

function _writeSessions(sessions) {
    try {
        const dir = path.dirname(SESSIONS_FILE);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2));
    } catch (err) {
        console.error('[SessionService] Error writing sessions:', err.message);
        throw new Error('Failed to persist session data.');
    }
}

// ---- Public API ----

/**
 * Create a new session for a startup idea.
 * @param {string} idea - The user's startup idea text
 * @returns {object} The newly created session object
 */
function createSession(idea) {
    const sessions = _readSessions();
    const id = uuidv4();

    const session = {
        id,
        status: SessionStatus.GATHERING_INFO,
        idea,
        questions: [],
        userAnswers: [],
        agent1Report: null,
        agent2Plan: null,
        history: [], // sliding window of last 3-4 interactions
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    sessions[id] = session;
    _writeSessions(sessions);
    return session;
}

/**
 * Get a session by ID.
 * @param {string} id - Session UUID
 * @returns {object|null}
 */
function getSession(id) {
    const sessions = _readSessions();
    return sessions[id] || null;
}

/**
 * Update a session with partial data.
 * Automatically manages the sliding window for history (max 4 entries).
 * @param {string} id - Session UUID
 * @param {object} data - Partial data to merge
 * @returns {object} The updated session
 */
function updateSession(id, data) {
    const sessions = _readSessions();
    if (!sessions[id]) {
        throw new Error(`Session not found: ${id}`);
    }

    // Merge data
    sessions[id] = { ...sessions[id], ...data, updatedAt: new Date().toISOString() };

    // Enforce sliding window on history (max 4 entries)
    if (sessions[id].history && sessions[id].history.length > 4) {
        sessions[id].history = sessions[id].history.slice(-4);
    }

    _writeSessions(sessions);
    return sessions[id];
}

/**
 * Add an interaction to the session history (sliding window).
 * @param {string} id - Session UUID
 * @param {string} role - "user" or "agent"
 * @param {string} content - The message content
 */
function addToHistory(id, role, content) {
    const sessions = _readSessions();
    if (!sessions[id]) {
        throw new Error(`Session not found: ${id}`);
    }

    sessions[id].history.push({ role, content, timestamp: new Date().toISOString() });

    // Sliding window: keep only last 4
    if (sessions[id].history.length > 4) {
        sessions[id].history = sessions[id].history.slice(-4);
    }

    sessions[id].updatedAt = new Date().toISOString();
    _writeSessions(sessions);
    return sessions[id];
}

/**
 * Get all sessions (for debugging).
 * @returns {object}
 */
function getAllSessions() {
    return _readSessions();
}

module.exports = {
    SessionStatus,
    createSession,
    getSession,
    updateSession,
    addToHistory,
    getAllSessions,
};
