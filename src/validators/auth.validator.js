const { z } = require('zod');
const { ROLES } = require('../utils/constants');

const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum([ROLES.RIDER, ROLES.DRIVER], {
    errorMap: () => ({ message: 'Role must be either rider or driver' })
  })
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required')
});

module.exports = {
  registerSchema,
  loginSchema
};