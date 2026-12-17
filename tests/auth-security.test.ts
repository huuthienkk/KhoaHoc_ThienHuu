import test from "node:test";
import assert from "node:assert/strict";

import { signSessionToken, verifySessionToken } from "../lib/auth/session-token.ts";
import { canAccessCourse, DEFAULT_LEGACY_COURSE_ID, isActiveSession } from "../lib/auth/access.ts";

const TEST_SECRET = "test-secret-key-for-hmac-256";

test("signSessionToken & verifySessionToken: round-trip valid payload and rejects expired token", async () => {
  const payload = { uid: "u1", email: "hocvien@example.com", sessionId: "sess-123" };
  const token = await signSessionToken(payload, TEST_SECRET);
  const verified = await verifySessionToken(token, TEST_SECRET);

  assert.equal(verified?.uid, payload.uid);
  assert.equal(verified?.email, payload.email);
  assert.equal(verified?.sessionId, payload.sessionId);
  assert.ok(typeof verified?.exp === "number" && verified.exp > Date.now());

  const expiredToken = await signSessionToken({ ...payload, exp: Date.now() - 1000 }, TEST_SECRET);
  assert.equal(await verifySessionToken(expiredToken, TEST_SECRET), null);
});

test("verifySessionToken: rejects tampered payload, bad signature, wrong secret, and legacy unsigned JSON", async () => {
  const token = await signSessionToken(
    { uid: "u1", email: "hocvien@example.com", sessionId: "sess-123" },
    TEST_SECRET
  );
  const [body, sig] = token.split(".");

  // Tampered payload
  const forgedBody = Buffer.from(JSON.stringify({ uid: "admin", email: "admin@example.com", sessionId: "" })).toString(
    "base64url"
  );
  assert.equal(await verifySessionToken(`${forgedBody}.${sig}`, TEST_SECRET), null);

  // Tampered signature
  assert.equal(await verifySessionToken(`${body}.invalid-signature`, TEST_SECRET), null);

  // Wrong secret
  assert.equal(await verifySessionToken(token, "wrong-secret"), null);

  // Legacy unsigned JSON cookie
  const legacyCookie = encodeURIComponent(JSON.stringify({ uid: "u1", email: "a@b.com", sessionId: "sess-123" }));
  assert.equal(await verifySessionToken(legacyCookie, TEST_SECRET), null);
});

test("signSessionToken: rejects empty sessionId or uid", async () => {
  await assert.rejects(() => signSessionToken({ uid: "u1", email: "a@b.com", sessionId: "" }, TEST_SECRET));
  await assert.rejects(() => signSessionToken({ uid: "", email: "a@b.com", sessionId: "s1" }, TEST_SECRET));
});

test("isActiveSession: blocks empty sessionId bypass and suspended users", () => {
  // Critical regression check: "" === "" must NEVER pass
  assert.equal(
    isActiveSession(
      { id: "admin-1", email: "admin@example.com", lastSessionId: "", status: "active" },
      { uid: "admin-1", email: "admin@example.com", sessionId: "" }
    ),
    false
  );

  // Suspended user with matching sessionId must be rejected
  assert.equal(
    isActiveSession(
      { id: "u1", email: "u1@example.com", lastSessionId: "sess-1", status: "suspended" },
      { uid: "u1", email: "u1@example.com", sessionId: "sess-1" }
    ),
    false
  );

  // Mismatched sessionId (logged in elsewhere)
  assert.equal(
    isActiveSession(
      { id: "u1", email: "u1@example.com", lastSessionId: "sess-2", status: "active" },
      { uid: "u1", email: "u1@example.com", sessionId: "sess-1" }
    ),
    false
  );

  // Valid active session
  assert.equal(
    isActiveSession(
      { id: "u1", email: "u1@example.com", lastSessionId: "sess-1", status: "active" },
      { uid: "u1", email: "u1@example.com", sessionId: "sess-1" }
    ),
    true
  );
});

test("canAccessCourse: enforces enrollment, legacy fallback, preview, admin, and suspension", () => {
  // Legacy user (enrolledCourseIds undefined) gets default legacy course only
  const legacyUser = { id: "u1", email: "u1@example.com" };
  assert.equal(canAccessCourse(legacyUser, DEFAULT_LEGACY_COURSE_ID), true);
  assert.equal(canAccessCourse(legacyUser, "course-2"), false);

  // Explicitly enrolled user
  const student = { id: "u2", email: "u2@example.com", status: "active" as const, enrolledCourseIds: ["course-2"] };
  assert.equal(canAccessCourse(student, "course-2"), true);
  assert.equal(canAccessCourse(student, DEFAULT_LEGACY_COURSE_ID), false);
  assert.equal(canAccessCourse(student, DEFAULT_LEGACY_COURSE_ID, { isPreview: true }), true);

  // Admin can access any course
  assert.equal(canAccessCourse(student, "course-99", { isAdmin: true }), true);

  // Suspended user blocked from enrolled courses
  const suspended = { id: "u3", email: "u3@example.com", status: "suspended" as const, enrolledCourseIds: ["course-2"] };
  assert.equal(canAccessCourse(suspended, "course-2"), false);
});

test("activation code format validation blocks path traversal and invalid characters", async () => {
  const { isValidActivationCodeFormat, normalizeActivationCode } = await import("../lib/auth/access.ts");

  assert.equal(isValidActivationCodeFormat(normalizeActivationCode(" th-7k3m-9p2x ")), true);
  assert.equal(isValidActivationCodeFormat(normalizeActivationCode("TH/AAA/BBB")), false);
  assert.equal(isValidActivationCodeFormat(normalizeActivationCode("../users/admin")), false);
  assert.equal(isValidActivationCodeFormat(normalizeActivationCode("abc")), false);
});
