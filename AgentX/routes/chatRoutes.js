// ============================================
// SARA AI — Chat Routes
// ============================================

const express = require('express');
const router = express.Router();
const { handleChat } = require('../controllers/chatController');

// POST /api/chat — Groq Gatekeeper + session creation
router.post('/', handleChat);

module.exports = router;
