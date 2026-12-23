import crypto from "node:crypto";
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
function generateBookingReference(date = /* @__PURE__ */ new Date()) {
  const year = date.getUTCFullYear();
  const bytes = crypto.randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return `MED-${year}-${suffix}`;
}
export {
  generateBookingReference
};
