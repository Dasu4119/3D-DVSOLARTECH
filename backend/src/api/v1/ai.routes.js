import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { analyzeWithAI } from '../services/ai.service.js';

const router = Router();

router.use(auth);

// Analyze solar design with AI
router.post('/analyze', asyncHandler(async (req, res) => {
  const { projectId, designData, question } = req.body;
  
  if (!question) {
    throw new AppError('Question required', 400);
  }
  
  const analysis = await analyzeWithAI({
    projectId,
    designData,
    question
  });
  
  res.json({
    question,
    analysis,
    timestamp: new Date().toISOString()
  });
}));

// Get AI suggestions for solar optimization
router.post('/suggest', asyncHandler(async (req, res) => {
  const { projectData } = req.body;
  
  if (!projectData) {
    throw new AppError('Project data required', 400);
  }
  
  const suggestions = await analyzeWithAI({
    question: `Provide optimization suggestions for this solar project: ${JSON.stringify(projectData)}`
  });
  
  res.json({
    suggestions,
    timestamp: new Date().toISOString()
  });
}));

export default router;
