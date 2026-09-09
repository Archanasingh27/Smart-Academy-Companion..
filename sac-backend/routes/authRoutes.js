import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { registerRules, loginRules } from '../validators/authValidator.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/register', registerRules, validate, authController.register);
router.post('/login', loginRules, validate, authController.login);
router.get('/me', protect, authController.getMe);

export default router;
