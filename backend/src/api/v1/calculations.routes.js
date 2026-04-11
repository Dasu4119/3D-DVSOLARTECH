import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth } from '../middleware/auth.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// Get calculations for a project
router.get('/project/:projectId', asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.projectId } });
  
  if (!project || project.userId !== req.user.userId) {
    throw new AppError('Project not found', 404);
  }
  
  const calculations = await prisma.calculation.findMany({
    where: { projectId: req.params.projectId }
  });
  
  res.json(calculations);
}));

// Get calculation by ID
router.get('/:id', asyncHandler(async (req, res) => {
  const calc = await prisma.calculation.findUnique({
    where: { id: req.params.id },
    include: { project: true }
  });
  
  if (!calc || calc.project.userId !== req.user.userId) {
    throw new AppError('Calculation not found', 404);
  }
  
  res.json(calc);
}));

// Create calculation
router.post('/', asyncHandler(async (req, res) => {
  const { projectId, type, result, data } = req.body;
  
  if (!projectId || !type) {
    throw new AppError('Missing required fields', 400);
  }
  
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  
  if (!project || project.userId !== req.user.userId) {
    throw new AppError('Project not found', 404);
  }
  
  const calculation = await prisma.calculation.create({
    data: {
      projectId,
      userId: req.user.userId,
      type,
      result: result || 0,
      data: data || {}
    }
  });
  
  res.status(201).json(calculation);
}));

// Delete calculation
router.delete('/:id', asyncHandler(async (req, res) => {
  const calc = await prisma.calculation.findUnique({
    where: { id: req.params.id },
    include: { project: true }
  });
  
  if (!calc || calc.project.userId !== req.user.userId) {
    throw new AppError('Calculation not found', 404);
  }
  
  await prisma.calculation.delete({ where: { id: req.params.id } });
  res.json({ message: 'Calculation deleted' });
}));

export default router;
