import { Router } from 'express';
import { documentController } from '../controllers/documentController.js';
import { uploadDocumentRules } from '../validators/documentValidator.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';
import { upload } from '../config/multer.js';

const router = Router();
router.use(protect);

router.get('/', documentController.list);
router.post('/upload', authorize('student'), upload.single('file'), uploadDocumentRules, validate, documentController.upload);
router.delete('/:id', documentController.delete);
router.patch('/:id/verify', authorize('faculty', 'admin'), documentController.verify);

export default router;
