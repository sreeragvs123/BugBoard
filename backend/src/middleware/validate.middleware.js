import { ApiError } from '../utils/ApiError.js';

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const details = result.error.issues.map((i) => ({
      field: i.path.slice(1).join('.'),
      message: i.message,
    }));
    return next(new ApiError(400, 'Validation failed', details));
  }

  const { body, query } = result.data;
  if (body) req.body = body;
  if (query) req.validatedQuery = query; // see note below
  next();
};