// validate({ params, query, body }) parses each part with its zod schema.
// Parsed (coerced, defaulted, stripped) values replace the raw ones.
// A ZodError is passed to next() and becomes a 400 in errorHandler.
export const validate = (schemas) => (req, res, next) => {
  try {
    if (schemas.params) req.params = schemas.params.parse(req.params);
    if (schemas.query) req.query = schemas.query.parse(req.query);
    if (schemas.body) req.body = schemas.body.parse(req.body);
    next();
  } catch (err) {
    next(err);
  }
};
