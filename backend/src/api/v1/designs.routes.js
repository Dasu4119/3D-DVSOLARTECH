import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth } from '../middleware/auth.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// Get designs for a project
router.get('/project/:projectId', asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.projectId } });
  
  if (!project || project.userId !== req.user.userId) {
    throw new AppError('Project not found', 404);
  }
  
  const designs = await prisma.design.findMany({
    where: { projectId: req.params.projectId },
    include: { calculations: true }
  });
  
  res.json(designs);
}));

// Get design by ID
router.get('/:id', asyncHandler(async (req, res) => {
  const design = await prisma.design.findUnique({
    where: { id: req.params.id },
    include: { calculations: true, project: true }
  });
  
  if (!design || design.project.userId !== req.user.userId) {
    throw new AppError('Design not found', 404);
  }
  
  res.json(design);
}));

// Create design
router.post('/', asyncHandler(async (req, res) => {
  const { projectId, name, data3d, config } = req.body;
  
  if (!projectId || !name) {
    throw new AppError('Missing required fields', 400);
  }
  
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  
  if (!project || project.userId !== req.user.userId) {
    throw new AppError('Project not found', 404);
  }
  
  const design = await prisma.design.create({
    data: {
      projectId,
      name,
      data3d: data3d || {},
      config: config || {}
    }
  });
  
  res.status(201).json(design);
}));

// Update design
router.put('/:id', asyncHandler(async (req, res) => {
  const design = await prisma.design.findUnique({
    where: { id: req.params.id },
    include: { project: true }
  });
  
  if (!design || design.project.userId !== req.user.userId) {
    throw new AppError('Design not found', 404);
  }
  
  const updated = await prisma.design.update({
    where: { id: req.params.id },
    data: req.body
  });
  
  res.json(updated);
}));

// Delete design
router.delete('/:id', asyncHandler(async (req, res) => {
  const design = await prisma.design.findUnique({
    where: { id: req.params.id },
    include: { project: true }
  });
  
  if (!design || design.project.userId !== req.user.userId) {
    throw new AppError('Design not found', 404);
  }
  
  await prisma.design.delete({ where: { id: req.params.id } });
  res.json({ message: 'Design deleted' });
}));

export default router;
