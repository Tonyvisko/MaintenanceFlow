// AI Routes

import { Router } from 'express';
import * as aiController from '../controllers/ai.controller';

const router = Router();

router.post('/consult', aiController.getConsultation);
router.post('/predict', aiController.getPrediction);
router.get('/chat-history', aiController.getChatHistory);
router.get('/troubleshoot/:issueType', aiController.getTroubleshootingGuide);

export default router;
