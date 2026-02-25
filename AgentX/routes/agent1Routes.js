// ============================================
// SARA AI — Agent 1 Routes (Idea Analysis)
// ============================================

const express = require('express');
const router = express.Router();
const { analyze, feedback, approve } = require('../controllers/agent1Controller');

// POST /api/agent1/analyze — Generate Idea Analysis Report
router.post('/analyze', analyze);

// POST /api/agent1/feedback — Re-analyze with user feedback
router.post('/feedback', feedback);

// POST /api/agent1/approve — Approve report, ready for Agent 2
router.post('/approve', approve);

module.exports = router;
