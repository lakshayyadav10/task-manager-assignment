import { ApiError } from "../utils/apiError.js";

export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query
  });

  if (!result.success) {
    const details = result.error.errors.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message
    }));
    return next(new ApiError(400, "Validation failed", details));
  }

  req.validated = result.data;
  next();
};
