
import { Router } from 'express';

import {
    signup,
    login,
} from '../controllers/auth.controller.js';

import {
    signupValidation,
    loginValidation,
} from '../validators/auth.validators.js';

const router = Router();

// Registration endpoint
router.post('/signup', signupValidation, signup);

// Login endpoint
router.post('/login', loginValidation, login);

export default router;
