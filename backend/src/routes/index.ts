import { Router } from 'express';
import { healthRoutes } from './health.routes.js';

const apiRouter = Router();

// Mount domain routes
apiRouter.use('/health', healthRoutes);

export { apiRouter };
