// ============================================
// SARA AI — Agent 2 Routes (Planning)
// ============================================

const express = require('express');
const router = express.Router();
const { plan, feedback, approve } = require('../controllers/agent2Controller');

// POST /api/agent2/plan — Generate Execution Plan
router.post('/plan', plan);

// POST /api/agent2/feedback — Re-plan with user feedback
router.post('/feedback', feedback);

// POST /api/agent2/approve — Approve plan, mark COMPLETED
router.post('/approve', approve);

module.exports = router;
