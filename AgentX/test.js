// Quick test script — run with: node test.js
require('dotenv').config();

const http = require('http');

function post(path, body) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify(body);
        const options = {
            hostname: 'localhost',
            port: 3000,
            path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(data),
            },
        };

        const req = http.request(options, (res) => {
            let raw = '';
            res.on('data', (chunk) => (raw += chunk));
            res.on('end', () => {
                try {
                    resolve(JSON.parse(raw));
                } catch {
                    resolve(raw);
                }
            });
        });

        req.on('error', reject);
        req.write(data);
        req.end();
    });
}

async function runTest() {
    console.log('\n========== SARA AI TEST ==========\n');

    // Test 1: Chat (should not create a session)
    console.log('--- Test 1: Chat Intent ---');
    const chat = await post('/api/chat', { message: 'Hi' });
    console.log(JSON.stringify(chat, null, 2));

    // Test 2: Idea Intent
    console.log('\n--- Test 2: Idea Intent ---');
    const idea = await post('/api/chat', { message: 'I want to build a fast food stall startup' });
    console.log(JSON.stringify(idea, null, 2));

    const sessionId = idea.sessionId;
    if (!sessionId) {
        console.log('\n[ERROR] No sessionId returned. Something went wrong with Agent 1.');
        return;
    }

    // If questions came back, submit answers
    if (idea.agent1 && idea.agent1.status === 'needs_info') {
        console.log('\n--- Test 3: Submit Answers ---');
        const answers = [
            '50,000 INR budget',
            'College students aged 18-24',
            'Fixed stall near a college in Delhi',
        ];
        const report = await post('/api/agent1/analyze', { sessionId, answers });
        console.log('Report (first 500 chars):', JSON.stringify(report).substring(0, 500));

        // Approve
        console.log('\n--- Test 4: Approve Agent 1 ---');
        const approved = await post('/api/agent1/approve', { sessionId });
        console.log(JSON.stringify(approved, null, 2));

        // Generate plan
        console.log('\n--- Test 5: Generate Plan ---');
        const plan = await post('/api/agent2/plan', { sessionId });
        console.log('Plan (first 500 chars):', JSON.stringify(plan).substring(0, 500));
    } else if (idea.agent1 && idea.agent1.status === 'ready') {
        console.log('\n--- Test 3: Direct Report (no questions needed) ---');
        const report = await post('/api/agent1/analyze', { sessionId });
        console.log('Report (first 500 chars):', JSON.stringify(report).substring(0, 500));
    }

    console.log('\n========== TEST COMPLETE ==========\n');
}

runTest().catch((err) => {
    console.error('[Test Error]', err.message);
});
