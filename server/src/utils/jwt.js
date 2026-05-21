import crypto from "crypto";
import { ApiError } from "./apiError.js";

function base64url(value) {
  return Buffer.from(value).toString("base64url");
}

function parseExpiry(value = "7d") {
  const amount = Number.parseInt(value, 10);
  if (value.endsWith("h")) return amount * 60 * 60;
  if (value.endsWith("m")) return amount * 60;
  if (value.endsWith("d")) return amount * 24 * 60 * 60;
  return amount || 7 * 24 * 60 * 60;
}

export function signToken(payload) {
  const secret = process.env.JWT_SECRET || "development_secret_change_me";
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const body = {
    ...payload,
    iat: now,
    exp: now + parseExpiry(process.env.JWT_EXPIRES_IN)
  };
  const unsigned = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(body))}`;
  const signature = crypto.createHmac("sha256", secret).update(unsigned).digest("base64url");
  return `${unsigned}.${signature}`;
}

export function verifyToken(token) {
  const secret = process.env.JWT_SECRET || "development_secret_change_me";
  const [header, payload, signature] = token.split(".");
  if (!header || !payload || !signature) throw new ApiError(401, "Invalid token");

  const expected = crypto.createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url");
  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (providedBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(providedBuffer, expectedBuffer)) {
    throw new ApiError(401, "Invalid token");
  }

  const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
    throw new ApiError(401, "Token expired");
  }
  return decoded;
}
