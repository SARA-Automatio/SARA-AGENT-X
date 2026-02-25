// ============================================
// SARA AI — Server Entry Point
// ============================================

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { errorHandler } = require('./middleware/errorHandler');

// Route imports
const chatRoutes = require('./routes/chatRoutes');
const agent1Routes = require('./routes/agent1Routes');
const agent2Routes = require('./routes/agent2Routes');

const app = express();
const PORT = process.env.PORT || 3000;

// ---- Middleware ----
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve static files from /public

// ---- Request Logger (dev) ----
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// ---- Routes ----
app.use('/api/chat', chatRoutes);
app.use('/api/agent1', agent1Routes);
app.use('/api/agent2', agent2Routes);

// ---- Debug/Viewer Route: Get Session ----
const { getSession } = require('./services/sessionService');
app.get('/api/session/:id', (req, res) => {
    const session = getSession(req.params.id);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });
    res.json({ success: true, session });
});

// ---- Health Check ----
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        service: 'SARA AI Backend',
        status: 'running',
        timestamp: new Date().toISOString(),
    });
});

// ---- Global Error Handler ----
app.use(errorHandler);

// ---- Start Server ----
app.listen(PORT, () => {
    console.log(`\n========================================`);
    console.log(`  SARA AI Backend is running!`);
    console.log(`  Port: ${PORT}`);
    console.log(`  Health: http://localhost:${PORT}/api/health`);
    console.log(`========================================\n`);
    console.log('Available endpoints:');
    console.log('  POST /api/chat           — Gatekeeper (intent classification)');
    console.log('  POST /api/agent1/analyze — Agent 1: Generate Idea Analysis');
    console.log('  POST /api/agent1/feedback— Agent 1: Re-analyze with feedback');
    console.log('  POST /api/agent1/approve — Agent 1: Approve report');
    console.log('  POST /api/agent2/plan    — Agent 2: Generate Execution Plan');
    console.log('  POST /api/agent2/feedback— Agent 2: Re-plan with feedback');
    console.log('  POST /api/agent2/approve — Agent 2: Approve plan (COMPLETED)');
    console.log('');
});
