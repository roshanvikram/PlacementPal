// Forwards rejected promises to Express's error handler, so controllers need no try/catch.
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
