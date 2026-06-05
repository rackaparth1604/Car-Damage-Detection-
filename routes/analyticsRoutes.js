import express from 'express';
import { getAnalyticsSummary } from '../controllers/analyticsController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, requireAdmin, getAnalyticsSummary);

export default router;
