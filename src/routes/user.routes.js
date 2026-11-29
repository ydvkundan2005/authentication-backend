import { Router } from 'express';

import {
  getProfile,
  updateProfile,
  deleteProfile,
} from '../controllers/user.controller.js';

import {
  updateProfileValidation,
} from '../validators/user.validators.js';

const router = Router();

// Retrieve authenticated user's profile
router.get('/profile', getProfile);

// Update authenticated user's profile
router.put('/profile', updateProfileValidation, updateProfile);

// Delete authenticated user's account
router.delete('/profile', deleteProfile);

export default router;
