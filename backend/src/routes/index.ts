import { Router } from 'express';
import { healthRoutes } from './health.routes.js';
import { curriculumRoutes } from '../modules/curriculum/curriculum.routes.js';
import { authRoutes } from '../modules/auth/auth.routes.js';
import { practiceRoutes } from '../modules/practice/practice.routes.js';
import { aiRoutes } from '../modules/ai/ai.routes.js';
import { adminRoutes } from '../modules/admin/admin.routes.js';
import { analyticsRoutes } from '../modules/analytics/analytics.routes.js';
import { textbookRoutes } from '../modules/textbook/textbook.routes.js';
import { workspaceRoutes } from '../modules/workspace/workspace.routes.js';

const apiRouter = Router();

// Mount domain routes
apiRouter.use('/health', healthRoutes);
apiRouter.use('/curriculum', curriculumRoutes);
apiRouter.use('/textbooks', textbookRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/practice', practiceRoutes);
apiRouter.use('/ai', aiRoutes);
apiRouter.use('/admin', adminRoutes);
apiRouter.use('/analytics', analyticsRoutes);
apiRouter.use('/workspace', workspaceRoutes);

export { apiRouter };


