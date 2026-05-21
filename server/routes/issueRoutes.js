import { Router } from 'express';
import {
  getIssues,
  getMyIssues,
  getSingleIssue,
  createIssue,
  confirmIssue,
  disputeIssue,
} from '../controllers/issueController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.get('/my-issues', protect, getMyIssues);
router.get('/:id', getSingleIssue);
router.get('/', getIssues);
router.post('/', protect, upload.array('images', 2), createIssue);
router.put('/:id/confirm', protect, confirmIssue);
router.put('/:id/dispute', protect, disputeIssue);

export default router;
