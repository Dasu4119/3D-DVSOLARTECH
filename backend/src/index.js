import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './api/v1/auth.routes.js';
import projectRoutes from './api/v1/projects.routes.js';
import designRoutes from './api/v1/designs.routes.js';
import calculationRoutes from './api/v1/calculations.routes.js';
import reportRoutes from './api/v1/reports.routes.js';
import aiRoutes from './api/v1/ai.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/designs', designRoutes);
app.use('/api/v1/calculations', calculationRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/ai', aiRoutes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`✅ Solar Platform Backend running on port ${PORT}`);
  console.log(`📚 API docs: http://localhost:${PORT}/api/v1`);
});

export default app;
