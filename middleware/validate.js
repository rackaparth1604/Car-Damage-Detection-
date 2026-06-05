export const validateBody = (schema) => (req, res, next) => {
  try {
    // Parse using strict validation to disallow unrecognized keys
    req.body = schema.strict().parse(req.body);
    next();
  } catch (error) {
    if (error.name === 'ZodError' || error.errors) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.errors.map((err) => ({
          path: err.path.join('.'),
          message: err.message,
        })),
      });
    }
    next(error);
  }
};
