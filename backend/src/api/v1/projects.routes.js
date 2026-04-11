import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth } from '../middleware/auth.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// Get all projects
router.get('/', asyncHandler(async (req, res) => {
  const projects = await prisma.project.findMany({
    where: { userId: req.user.userId },
    include: { designs: true, components: true }
  });
  res.json(projects);
}));

// Get project by ID
router.get('/:id', asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({
    where: { id: req.params.id },
    include: { designs: true, components: true, calculations: true, reports: true }
  });
  
  if (!project || project.userId !== req.user.userId) {
    throw new AppError('Project not found', 404);
  }
  
  res.json(project);
}));

// Create project
router.post('/', asyncHandler(async (req, res) => {
  const { title, description, location, latitude, longitude, arrayType } = req.body;
  
  if (!title || !location || latitude === undefined || longitude === undefined) {
    throw new AppError('Missing required fields', 400);
  }
  
  const project = await prisma.project.create({
    data: {
      title,
      description,
      location,
      latitude,
      longitude,
      arrayType,
      userId: req.user.userId
    }
  });
  
  res.status(201).json(project);
}));

// Update project
router.put('/:id', asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id } });
  
  if (!project || project.userId !== req.user.userId) {
    throw new AppError('Project not found', 404);
  }
  
  const updated = await prisma.project.update({
    where: { id: req.params.id },
    data: req.body
  });
  
  res.json(updated);
}));

// Delete project
router.delete('/:id', asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id } });
  
  if (!project || project.userId !== req.user.userId) {
    throw new AppError('Project not found', 404);
  }
  
  await prisma.project.delete({ where: { id: req.params.id } });
  res.json({ message: 'Project deleted' });
}));

export default router;
