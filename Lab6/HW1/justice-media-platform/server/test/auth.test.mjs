import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import http from "node:http";
import https from "node:https";
import { after, before, mock, test } from "node:test";
import dotenv from "dotenv";

const projectId = "demo-justice-media";
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const methods = ["POST", "PUT", "PATCH", "DELETE"];
let server;
let origin;

before(async () => {
  Object.assign(process.env, dotenv.parse(readFileSync(".env.example")), {
    FIREBASE_PROJECT_ID: projectId,
    CLOUDINARY_CLOUD_NAME: "test-cloud",
    CLOUDINARY_API_KEY: "123456789",
    CLOUDINARY_API_SECRET: "test-secret",
  });
  delete process.env.FIREBASE_CLIENT_EMAIL;
  delete process.env.FIREBASE_PRIVATE_KEY;
  delete process.env.FIREBASE_AUTH_EMULATOR_HOST;

  // Only replace Google's certificate response. Firebase Admin verifies each JWT.
  mock.method(https, "request", (options, callback) => {
    assert.equal(options.hostname, "www.googleapis.com");
    assert.match(options.path, /securetoken@system\.gserviceaccount\.com$/);
    return http.request(origin + "/certs", callback);
  });
  const { app } = await import("../src/app.ts");
  app.get("/certs", (_req, res) => {
    res.json({ test: publicKey.export({ type: "spki", format: "pem" }) });
  });
  app.all("/api/v2/test", (req, res) => {
    res.json({ uid: req.user?.uid });
  });
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  origin = "http://127.0.0.1:" + server.address().port;
});

after(() => {
  mock.restoreAll();
  server?.close();
});

function token(overrides = {}) {
  const now = Math.floor(Date.now() / 1000);
  const encode = (data) => Buffer.from(JSON.stringify(data)).toString("base64url");
  const header = encode({ alg: "RS256", kid: "test" });
  const payload = encode({
    aud: projectId,
    iss: "https://securetoken.google.com/" + projectId,
    sub: "test-user",
    auth_time: now - 120,
    iat: now - 120,
    exp: now + 300,
    ...overrides,
  });
  const data = header + "." + payload;
  const signature = sign("sha256", Buffer.from(data), privateKey);
  return data + "." + signature.toString("base64url");
}

function request(method, authorization) {
  return fetch(origin + "/api/v2/test", {
    method,
    headers: authorization ? { authorization } : {},
  });
}

test("public requests need no token", async () => {
  for (const method of ["GET", "HEAD", "OPTIONS"]) {
    assert.equal((await request(method)).status, method === "OPTIONS" ? 204 : 200, method);
  }
});

function signMedia(body, idToken) {
  return fetch(origin + "/api/v2/media/sign", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(idToken && { Authorization: "Bearer " + idToken }),
    },
    body: JSON.stringify(body),
  });
}

test("media signing requires authentication before body validation", async () => {
  for (const credential of [undefined, "invalid", token({ exp: 1 })]) {
    const res = await signMedia({}, credential);
    assert.equal(res.status, 401);
    assert.equal((await res.json()).data, undefined);
  }
});

test("media signing rejects unsupported types and client-supplied signed fields", async () => {
  const idToken = token();
  for (const body of [
    {}, { resourceType: "raw" }, { resourceType: "image", timestamp: 123 },
    { resourceType: "image", public_id: "other" },
    { resourceType: "video", overwrite: true },
  ]) {
    const res = await signMedia(body, idToken);
    assert.equal(res.status, 400);
    assert.equal((await res.json()).data, undefined);
  }
});

test("image and video signatures match the upload fields and use fresh public IDs", async () => {
  const ids = new Set();
  for (const resourceType of ["image", "image", "video"]) {
    const start = Math.floor(Date.now() / 1000);
    const res = await signMedia({ resourceType }, token());
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    const body = await res.json();
    assert.equal(body.success, true);
    assert.ok(!JSON.stringify(body).includes(process.env.CLOUDINARY_API_SECRET));
    const { data } = body;
    assert.equal(data.resourceType, resourceType);
    assert.equal(data.cloudName, "test-cloud");
    assert.equal(data.apiKey, "123456789");
    assert.equal(data.uploadUrl, `https://api.cloudinary.com/v1_1/test-cloud/${resourceType}/upload`);
    assert.match(data.publicId, /^justice-media\/test-user\/[\da-f-]{36}$/);
    assert.ok(!ids.has(data.publicId));
    ids.add(data.publicId);
    assert.ok(Number.isInteger(data.timestamp));
    assert.ok(start <= data.timestamp && data.timestamp <= Math.floor(Date.now() / 1000));
    assert.equal(data.overwrite, "false");
    const fields = `overwrite=false&public_id=${data.publicId}&timestamp=${data.timestamp}`;
    const expected = createHash("sha256").update(fields + process.env.CLOUDINARY_API_SECRET).digest("hex");
    assert.equal(data.signature, expected);
  }
});

for (const method of methods) {
  test(method + " requires a token and forwards the verified user", async () => {
    const denied = await request(method);
    assert.equal(denied.status, 401);
    assert.equal(denied.headers.get("www-authenticate"), "Bearer");
    const accepted = await request(method, "Bearer " + token());
    assert.equal(accepted.status, 200);
    assert.deepEqual(await accepted.json(), { uid: "test-user" });
  });
}

test("malformed authorization headers return 401", async () => {
  for (const value of ["Basic abc", "Bearer", "Bearer a b", "Bearer malformed"]) {
    assert.equal((await request("POST", value)).status, 401);
  }
});

test("expired, wrong-project and incorrectly signed tokens return 401", async () => {
  const expired = token({ exp: Math.floor(Date.now() / 1000) - 60 });
  const otherProject = token({ aud: "demo-other" });
  const invalidSignature = token().replace(/\.[^.]+$/, ".invalid");
  for (const value of [expired, otherProject, invalidSignature]) {
    const response = await request("POST", "Bearer " + value);
    assert.equal(response.status, 401);
    assert.equal(response.headers.get("www-authenticate"), 'Bearer error="invalid_token"');
  }
});
