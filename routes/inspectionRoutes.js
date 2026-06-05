import express from 'express';
import { submitInspection } from '../controllers/inspectionController.js';
import { validateBody } from '../middleware/validate.js';
import { submitInspectionSchema } from '../validators/inspectionValidation.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// POST /api/inspections/submit
router.post('/submit', requireAuth, validateBody(submitInspectionSchema), submitInspection);

// PUT /api/inspections/:id (Stub for Edit)
router.put('/:id', requireAuth, requireAdmin, (req, res) => {
  res.status(200).json({ success: true, message: 'Edit endpoint (stub)' });
});

// DELETE /api/inspections/:id (Stub for Delete)
router.delete('/:id', requireAuth, requireAdmin, (req, res) => {
  res.status(200).json({ success: true, message: 'Delete endpoint (stub)' });
});

export default router;
