import { body, validationResult } from 'express-validator';

export const updateProfileValidation = [
  body('full_name')
    .exists()
    .withMessage('Full name is required.')
    .bail()
    .isString()
    .withMessage('Full name must be a string.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must contain 2 to 120 characters.'),

  (req, res, next) => {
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
  },
];
