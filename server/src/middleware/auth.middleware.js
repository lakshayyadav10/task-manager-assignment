import { User } from "../modules/users/user.model.js";
import { ApiError } from "../utils/apiError.js";
import { verifyToken } from "../utils/jwt.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new ApiError(401, "Authorization Bearer token required");
  }

  const decoded = verifyToken(token);
  const user = await User.findById(decoded.sub).select("-passwordHash");
  if (!user) throw new ApiError(401, "User no longer exists");

  req.user = user;
  next();
});

export const requireRole = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, "You do not have permission to access this resource"));
  }
  next();
};
