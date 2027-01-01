const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const sourcePath = path.join(__dirname, "..", "sw.js");

function createWorker(fetcher, initialEntries = {}) {
  const handlers = {};
  const entries = new Map(Object.entries(initialEntries));
  const cache = {
    async match(request) {
      return entries.get(typeof request === "string" ? request : request.url) || null;
    },
    async put(request, response) {
      entries.set(typeof request === "string" ? request : request.url, response);
    },
    async addAll() {}
  };
  const self = {
    location: new URL("https://example.test/feuerwehr-fit/sw.js"),
    addEventListener(name, handler) { handlers[name] = handler; },
    skipWaiting() {},
    clients: { claim() {} }
  };
  const caches = {
    async open() { return cache; },
    async keys() { return ["feuerwehr-fit-v8"]; },
    async delete() { return true; }
  };
  vm.runInNewContext(readFileSync(sourcePath, "utf8"), {
    self,
    caches,
    fetch: fetcher,
    URL,
    Promise
  }, { filename: sourcePath });
  return { handlers, entries };
}

test("App-Shell-Anfragen fragen das Netz vor einem vorhandenen Cache-Eintrag ab", async () => {
  const stale = { version: "alt" };
  const fresh = { ok: true, version: "neu", clone() { return this; } };
  const { handlers, entries } = createWorker(async () => fresh, {
    "https://example.test/feuerwehr-fit/": stale
  });
  let response;
  handlers.fetch({
    request: { method: "GET", mode: "navigate", url: "https://example.test/feuerwehr-fit/" },
    respondWith(value) { response = value; }
  });
  assert.equal(await response, fresh);
  assert.equal(entries.get("https://example.test/feuerwehr-fit/"), fresh);
});

test("Offline-Navigation fällt auf den vorhandenen App-Shell-Cache zurück", async () => {
  const cached = { version: "offline" };
  const { handlers } = createWorker(async () => { throw new Error("offline"); }, {
    "https://example.test/feuerwehr-fit/": cached
  });
  let response;
  handlers.fetch({
    request: { method: "GET", mode: "navigate", url: "https://example.test/feuerwehr-fit/" },
    respondWith(value) { response = value; }
  });
  assert.equal(await response, cached);
});

test("Fremde Ursprünge werden vom App-Service-Worker nicht abgefangen", () => {
  const { handlers } = createWorker(async () => { throw new Error("should not fetch"); });
  let intercepted = false;
  handlers.fetch({
    request: { method: "GET", mode: "navigate", url: "https://other.test/feuerwehr-fit/" },
    respondWith() { intercepted = true; }
  });
  assert.equal(intercepted, false);
});
