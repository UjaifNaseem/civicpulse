import { Router } from 'express';
import {
  getAllIssues,
  getStats,
  updateIssueStatus,
  deleteIssue,
  getUsers,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/issues', getAllIssues);
router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/issues/:id/status', updateIssueStatus);
router.delete('/issues/:id', deleteIssue);

export default router;
