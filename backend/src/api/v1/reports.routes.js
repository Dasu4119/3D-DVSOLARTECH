import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth } from '../middleware/auth.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { generatePDF } from '../services/pdf.service.js';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// Get reports for a project
router.get('/project/:projectId', asyncHandler(async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.projectId } });
  
  if (!project || project.userId !== req.user.userId) {
    throw new AppError('Project not found', 404);
  }
  
  const reports = await prisma.report.findMany({
    where: { projectId: req.params.projectId }
  });
  
  res.json(reports);
}));

// Get report by ID
router.get('/:id', asyncHandler(async (req, res) => {
  const report = await prisma.report.findUnique({
    where: { id: req.params.id },
    include: { project: true }
  });
  
  if (!report || report.project.userId !== req.user.userId) {
    throw new AppError('Report not found', 404);
  }
  
  res.json(report);
}));

// Create report
router.post('/', asyncHandler(async (req, res) => {
  const { projectId, title, content } = req.body;
  
  if (!projectId || !title) {
    throw new AppError('Missing required fields', 400);
  }
  
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  
  if (!project || project.userId !== req.user.userId) {
    throw new AppError('Project not found', 404);
  }
  
  const pdfUrl = await generatePDF({
    projectId,
    title,
    content
  });
  
  const report = await prisma.report.create({
    data: {
      projectId,
      userId: req.user.userId,
      title,
      content,
      pdfUrl
    }
  });
  
  res.status(201).json(report);
}));

// Delete report
router.delete('/:id', asyncHandler(async (req, res) => {
  const report = await prisma.report.findUnique({
    where: { id: req.params.id },
    include: { project: true }
  });
  
  if (!report || report.project.userId !== req.user.userId) {
    throw new AppError('Report not found', 404);
  }
  
  await prisma.report.delete({ where: { id: req.params.id } });
  res.json({ message: 'Report deleted' });
}));

export default router;
