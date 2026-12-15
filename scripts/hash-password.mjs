// Usage: node scripts/hash-password.mjs "your password"
// Paste the output into Netlify as ADMIN_PASSWORD_HASH.
import bcrypt from "bcryptjs";

const pw = process.argv[2];
if (!pw || pw.length < 12) {
  console.error("Give a password of at least 12 characters.");
  process.exit(1);
}
console.log(bcrypt.hashSync(pw, 12));
