const { z } = require('zod');

const updateRoleSchema = z.object({
  role: z.enum(['viewer', 'analyst', 'admin'], {
    required_error: 'Role is required and must be viewer, analyst, or admin'
  })
});

const updateStatusSchema = z.object({
  status: z.enum(['active', 'inactive'], {
    required_error: 'Status is required and must be active or inactive'
  })
});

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
  updateRoleSchema,
  updateStatusSchema,
  validateBody
};
