
import { body, validationResult } from 'express-validator';

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};

export const signupValidation = [
  body('full_name')
    .isString()
    .withMessage('Full name must be a string.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must contain 2 to 120 characters.'),

  body('email')
    .isString()
    .withMessage('Email must be a string.')
    .bail()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .bail()
    .isLength({ max: 255 })
    .withMessage('Email must not exceed 255 characters.')
    .normalizeEmail(),

  body('password')
    .isString()
    .withMessage('Password must be a string.')
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must contain 8 to 72 characters.')
    .bail()
    .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
    .withMessage('Password must not exceed 72 UTF-8 bytes.'),

  handleValidationErrors,
];

export const loginValidation = [
  body('email')
    .isString()
    .withMessage('Email must be a string.')
    .bail()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),

  body('password')
    .isString()
    .withMessage('Password must be a string.')
    .bail()
    .isLength({ min: 1, max: 72 })
    .withMessage('Password is required and must not exceed 72 characters.')
    .bail()
    .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
    .withMessage('Password must not exceed 72 UTF-8 bytes.'),

  handleValidationErrors,
];
