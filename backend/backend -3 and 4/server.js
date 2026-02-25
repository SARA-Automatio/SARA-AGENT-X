import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import dotenv from 'dotenv';
import { runArchitectureAgent } from './services/architectureAgent.js';
import { runTaskAgent } from './services/taskAgent.js';

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

app.post('/api/build-startup', async (req, res) => {
    const { startupIdea, userLocation = "India" } = req.body;

    try {
        console.log(`Step 1: Designing architecture for "${startupIdea}"...`);
        const architecture = await runArchitectureAgent(startupIdea);

        console.log(`Step 2: Generating tasks based on architecture (location: ${userLocation})...`);
        const tasks = await runTaskAgent(architecture, userLocation);
        console.dir({ architecture, tasks }, { depth: null, colors: true });

        res.json({
            success: true,
            architecture: architecture,
            tasks: tasks
        });

    } catch (error) {
        console.error("Agent Error:", error);
        res.status(500).json({ success: false, message: "Agents failed to execute." });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`SARA AI Engine active on http://localhost:${PORT}`);
});