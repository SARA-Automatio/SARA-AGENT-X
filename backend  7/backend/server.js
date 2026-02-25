import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import { runArchitectureAgent } from './services/architectureAgent.js';
import { runTaskAgent } from './services/taskAgent.js';

const app = express();
app.use(express.json());
app.use(cors());

app.post('/api/build-startup', async (req, res) => {
    // Destructure location from request body
    const { startupIdea, location } = req.body;

    try {
        console.log(`Step 1: Designing architecture for ${startupIdea}...`);
        const architecture = await runArchitectureAgent(startupIdea);

        console.log(`Step 2: Generating tasks for ${location}...`);
        // Pass location to the Task Agent so it can search the Storage Layer correctly
        const tasks = await runTaskAgent(architecture, location);

        console.dir({ architecture, tasks }, { depth: null, colors: true });

        res.json({
            success: true,
            architecture: architecture,
            tasks: tasks
        });

    } catch (error) {
        console.error("❌ Agent Error Stack:", error.stack);
        console.error("❌ Agent Error Message:", error.message);
        res.status(500).json({ success: false, message: "Agents failed to execute.", error: error.message });
    }
});

const PORT = 3200;
app.listen(PORT, () => {
    console.log(`🚀 SARA AI Engine active on http://localhost:${PORT}`);
});