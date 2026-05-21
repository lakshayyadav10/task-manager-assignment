import crypto from "crypto";

const KEY_LENGTH = 64;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, storedValue) {
  const [salt, originalHash] = storedValue.split(":");
  if (!salt || !originalHash) return false;
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH);
  const original = Buffer.from(originalHash, "hex");
  return original.length === hash.length && crypto.timingSafeEqual(original, hash);
}
