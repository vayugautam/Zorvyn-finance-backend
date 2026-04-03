const { z } = require('zod');

// Regex for YYYY-MM-DD or equivalent valid parseable date strings
const dateSchema = z.string().refine((val) => !isNaN(new Date(val).getTime()), {
  message: 'Invalid date string'
});

const createRecordSchema = z.object({
  amount: z.number().positive('Amount must be a positive number'),
  type: z.enum(['income', 'expense'], { required_error: 'Type must be income or expense' }),
  category: z.string().min(1, 'Category is required'),
  date: dateSchema,
  notes: z.string().optional()
});

const updateRecordSchema = createRecordSchema.partial();

function validateBody(schema) {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = {
  createRecordSchema,
  updateRecordSchema,
  validateBody
};
