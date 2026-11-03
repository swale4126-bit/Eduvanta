import { Router } from 'express';
import { healthRoutes } from './health.routes.js';
import { curriculumRoutes } from '../modules/curriculum/curriculum.routes.js';

const apiRouter = Router();

// Mount domain routes
apiRouter.use('/health', healthRoutes);
apiRouter.use('/curriculum', curriculumRoutes);

export { apiRouter };

