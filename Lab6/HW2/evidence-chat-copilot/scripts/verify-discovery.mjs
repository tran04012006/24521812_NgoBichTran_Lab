import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { preview } from "vite";

const server = await preview({
  preview: { host: "127.0.0.1", port: 4173, open: false }
});

try {
  const base = server.resolvedUrls.local[0];
  const files = ["llms.txt", "robots.txt", "webmcp-tools.json"];

  for (const name of files) {
    const source = await readFile("public/" + name);
    assert.deepEqual(await readFile("dist/" + name), source, name);

    const response = await fetch(new URL(name, base));
    assert.equal(response.status, 200, name);
    const mime = response.headers.get("content-type")?.split(";")[0];
    assert.equal(mime, name.endsWith(".json") ? "application/json" : "text/plain", name);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), source, name);
    console.log(name, response.status, mime);
  }

  const index = await readFile("dist/llms.txt", "utf8");
  const { tools } = JSON.parse(await readFile("dist/webmcp-tools.json", "utf8"));
  assert.deepEqual(tools.map(tool => tool.name), [
    "queryEvidenceTelemetry", "compareBanTimeline", "draftCommunityAppeal"
  ]);
  assert.deepEqual(tools.map(tool => tool.annotations.readOnlyHint), [true, true, false]);
  for (const tool of tools) {
    assert.equal(tool.annotations.untrustedContentHint, true, tool.name);
    assert.ok(index.includes(tool.name), tool.name);
  }

  const appeal = tools[2];
  assert.equal(appeal.requiresUserInteraction, true);
  assert.equal(appeal.storage, "localStorage");
  assert.equal(appeal.submitsToServer, false);

  for (const path of ["/", "/webmcp-tools.json", "/robots.txt"]) {
    assert.ok(index.includes("(" + path + ")"), path);
    const response = await fetch(new URL(path, base));
    assert.equal(response.status, 200, path);
    await response.body?.cancel();
  }
  console.log("Discovery checks passed.");
} finally {
  await server.close();
}
