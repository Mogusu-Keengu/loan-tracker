// No I, L, O, 0 or 1 so codes are easy to read out over the phone
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

// Uses the browser's secure random generator
export function generateInviteCode(length = 8) {
  const limit = 256 - (256 % ALPHABET.length); // avoids a bias toward the first letters
  let code = "";
  while (code.length < length) {
    for (const byte of crypto.getRandomValues(new Uint8Array(length))) {
      if (byte < limit && code.length < length) code += ALPHABET[byte % ALPHABET.length];
    }
  }
  return code;
}

// ABCD-EFGH is easier to read than ABCDEFGH
export const formatCode = (code) => `${code.slice(0, 4)}-${code.slice(4)}`;