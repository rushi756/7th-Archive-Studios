import test from "node:test";
import assert from "node:assert/strict";
import {
  constantTimeEqual,
  derivePasswordHash,
  evaluatePasswordStrength,
  generateSaltHex,
  verifyAdminCredentials,
  type StoredAdminCredential,
} from "./adminAuth";

test("derivePasswordHash uses PBKDF2-SHA256 deterministically per salt and differs across salts", async () => {
  const saltA = generateSaltHex(16);
  const saltB = generateSaltHex(16);
  assert.notEqual(saltA, saltB);

  const h1 = await derivePasswordHash("Studio!Pass2026", saltA);
  const h2 = await derivePasswordHash("Studio!Pass2026", saltA);
  const h3 = await derivePasswordHash("Studio!Pass2026", saltB);

  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.equal(h1.length, 64);
});

test("verifyAdminCredentials accepts matching email/password and rejects mismatches", async () => {
  const saltHex = generateSaltHex(16);
  const hashHex = await derivePasswordHash("Archive#Secure99", saltHex);
  const cred: StoredAdminCredential = {
    email: "admin@7tharchive.studio",
    saltHex,
    hashHex,
    iterations: 100_000,
    autoLockMinutes: 30,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  assert.equal(
    await verifyAdminCredentials("ADMIN@7tharchive.studio", "Archive#Secure99", cred),
    true
  );
  assert.equal(
    await verifyAdminCredentials("wrong@7tharchive.studio", "Archive#Secure99", cred),
    false
  );
  assert.equal(
    await verifyAdminCredentials("admin@7tharchive.studio", "WrongPass!12", cred),
    false
  );
});

test("constantTimeEqual and evaluatePasswordStrength behave accurately", () => {
  assert.equal(constantTimeEqual("abc123", "abc123"), true);
  assert.equal(constantTimeEqual("abc123", "abc124"), false);
  assert.equal(constantTimeEqual("short", "longer"), false);

  assert.equal(evaluatePasswordStrength("12345").valid, false);
  assert.equal(evaluatePasswordStrength("abcdefgh").valid, true);
  assert.equal(evaluatePasswordStrength("MyStrong!Pass2026").label, "Strong");
});
