const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const sourcePath = path.join(__dirname, "..", "app.js");

function createAppContext(initialStorage = {}, {
  collections = {},
  hash = "#/",
  baseURI = "https://example.test/feuerwehr-fit/",
  now
} = {}) {
  const elements = new Map();
  const values = new Map(Object.entries(initialStorage).map(([key, value]) => [key, JSON.stringify(value)]));
  const makeElement = selector => ({
    selector,
    innerHTML: "",
    value: "",
    files: [],
    dataset: {},
    style: {},
    classList: {
      add() {},
      remove() {},
      toggle() {},
      contains() { return false; }
    },
    listeners: {},
    addEventListener(name, handler) { this.listeners[name] = handler; },
    click() { this.clicked = true; },
    setAttribute() {},
    focus() {},
    scrollIntoView() {},
    querySelector() { return makeElement("nested"); },
    getAttribute() { return ""; }
  });
  const document = {
    baseURI,
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, makeElement(selector));
      return elements.get(selector);
    },
    querySelectorAll(selector) { return collections[selector] || []; },
    addEventListener() {},
    createElement(selector) { return makeElement(selector); }
  };
  const window = {
    addEventListener() {},
    scrollTo() {},
    matchMedia() { return { matches: false }; }
  };
  const ContextDate = now === undefined ? Date : class extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
  };
  const context = vm.createContext({
    document,
    window,
    location: { hash, hostname: "example.test" },
    navigator: {},
    localStorage: {
      getItem(key) { return values.has(key) ? values.get(key) : null; },
      setItem(key, value) { values.set(key, String(value)); },
      removeItem(key) { values.delete(key); }
    },
    sessionStorage: { getItem() { return null; }, setItem() {} },
    setInterval() {},
    clearTimeout() {},
    setTimeout() {},
    console,
    URL,
    Date: ContextDate,
    Math,
    JSON,
    Number,
    Object,
    Array,
    String,
    RegExp,
    Error,
    Map,
    Promise
  });
  vm.runInContext(
    `${readFileSync(sourcePath, "utf8")}\nglobalThis.testApi = { home, trainingPage, endurance, pushupChallengePage, challengeDayForDate, challengeDateForDay, weightPage, progressPage, testPage, safety, privacyPage, analysisPage, remindersPage, dataPage, getAnalysisEndpoint, normalizeImportedData, mergeImportedData, weightChart };`,
    context,
    { filename: sourcePath }
  );
  return { api: context.testApi, values, elements, document };
}

test("Dashboard sortiert Gewichte nach Datum statt Speicherreihenfolge", () => {
  const { api } = createAppContext({
    weights: { "2027-01-08": 102, "2027-01-01": 105 }
  });
  const html = api.home();
  assert.match(html, /102 kg/);
  assert.match(html, /3\.0 kg/);
});

test("Trainingsfortschritt zählt bis zum 24-Einheiten-Ziel und ist beschriftet", () => {
  const logs = Object.fromEntries(Array.from({ length: 24 }, (_, index) => [
    new Date(Date.UTC(2027, 0, index + 1)).toISOString().slice(0, 10),
    { letter: ["A", "B", "C"][index % 3] }
  ]));
  const { api } = createAppContext({ trainingLogs: logs });
  const html = api.home();
  assert.match(html, /aria-valuemax="24" aria-valuenow="24"/);
  assert.match(html, /width:100%/);
});

test("Import weist ungültige Datums- und Gewichtsangaben zurück", () => {
  const { api } = createAppContext();
  assert.throws(() => api.normalizeImportedData({ weights: { "2027-02-30": 100 } }), /ungültiges Datum/);
  assert.throws(() => api.normalizeImportedData({ weights: { "2027-01-01": 500 } }), /Gewicht ist ungültig/);
});

test("Import weist mehr als 60 aktive Erinnerungen zurück", () => {
  const { api } = createAppContext();
  const reminders = Array.from({ length: 61 }, (_, index) => ({
    title: `Training ${index}`,
    message: "Los",
    time: "18:00",
    day: "*",
    enabled: true
  }));
  assert.throws(() => api.normalizeImportedData({ reminders }), /höchstens 60 aktive Erinnerungen/);
});

test("Screenshot-Endpunkt bleibt unter dem GitHub-Pages-Projektpfad", () => {
  const { api } = createAppContext();
  assert.equal(api.getAnalysisEndpoint(), "https://example.test/feuerwehr-fit/api/analyze-screenshot");
  const local = createAppContext({}, { baseURI: "http://localhost:3000/" });
  assert.equal(local.api.getAnalysisEndpoint(), "http://localhost:3000/api/analyze-screenshot");
});

test("Wiederholter Import erzeugt keine doppelten Erinnerungen oder Fortschrittswerte", () => {
  const reminder = { title: "Training", message: "Los", time: "18:00", day: "1", enabled: true };
  const progress = { id: "p-1", date: "2027-01-01", name: "Schwimmen", value: "200", unit: "m", note: "" };
  const { api, values } = createAppContext({
    reminders: [reminder],
    customProgress: [progress],
    weights: { "2027-01-01": 105 }
  });
  const imported = api.normalizeImportedData({
    reminders: [reminder],
    customProgress: [progress],
    weights: { "2027-01-01": 104 }
  });
  for (const [key, value] of Object.entries(api.mergeImportedData(imported))) {
    values.set(key, JSON.stringify(value));
  }
  const mergedAgain = api.mergeImportedData(imported);
  assert.equal(mergedAgain.reminders.length, 1);
  assert.equal(mergedAgain.customProgress.length, 1);
  assert.equal(mergedAgain.weights["2027-01-01"], 104);
});

test("Liegestütz-Challenge zählt exakt vom 1. Januar bis Tag 365", () => {
  const { api } = createAppContext();
  assert.equal(api.challengeDayForDate("2027-01-01"), 1);
  assert.equal(api.challengeDayForDate("2027-01-02"), 2);
  assert.equal(api.challengeDayForDate("2027-12-31"), 365);
  assert.equal(api.challengeDayForDate("2028-01-01"), 0);
  assert.equal(api.challengeDayForDate("2027-02-29"), 0);
  assert.equal(api.challengeDateForDay(365), "2027-12-31");
  assert.match(api.pushupChallengePage("2027-01-02"), /Tag 2: 2 Liegestütze/);
});

test("Challenge-Fortschritt lässt sich speichern und in Sicherungen validiert zusammenführen", () => {
  const { api, values, elements, document } = createAppContext({}, {
    hash: "#/liegestuetz-challenge",
    now: "2027-01-02T12:00:00"
  });
  document.querySelector("#challengeReps").value = "1";
  elements.get("#saveChallenge").listeners.click();
  assert.deepEqual(JSON.parse(values.get("pushupChallenge")), { "2027-01-02": 1 });

  const imported = api.normalizeImportedData({ pushupChallenge: { "2027-01-01": 1 } });
  const merged = api.mergeImportedData(imported);
  assert.equal(merged.pushupChallenge["2027-01-01"], 1);
  assert.equal(merged.pushupChallenge["2027-01-02"], 1);
  assert.throws(() => api.normalizeImportedData({ pushupChallenge: { "2027-02-29": 20 } }), /ungültiges Datum/);
  assert.throws(() => api.normalizeImportedData({ pushupChallenge: { "2027-01-02": 1001 } }), /Wiederholungszahl ist ungültig/);
});

test("Schwimmplan enthält die drei abgestuften Trainingsphasen und Wasser-Sicherheit", () => {
  const { api } = createAppContext();
  const html = api.endurance();
  assert.match(html, /Woche 1–3/);
  assert.match(html, /Woche 4–6/);
  assert.match(html, /Woche 7–8/);
  assert.match(html, /Badeaufsicht/);
  assert.match(html, /brusttiefen Wasser/);
});

test("Fotoauswertung bietet getrennte Kamera- und Bildauswahl-Aktionen", () => {
  const { api } = createAppContext();
  const html = api.analysisPage();
  assert.match(html, /id="capturePhoto"/);
  assert.match(html, /id="selectPhoto"/);
  assert.match(html, /id="analysisCamera"[^>]+capture="environment"/);
  assert.match(html, /id="analysisImage"[^>]+accept="image\/\*"/);
});

test("Kamera- und Fotoauswahl verwenden dieselbe Bildvorschau", () => {
  const { elements, document } = createAppContext({}, { hash: "#/analyse" });
  const camera = document.querySelector("#analysisCamera");
  const gallery = document.querySelector("#analysisImage");
  elements.get("#capturePhoto").listeners.click();
  elements.get("#selectPhoto").listeners.click();
  assert.equal(camera.clicked, true);
  assert.equal(gallery.clicked, true);

  camera.files = [new Blob(["camera"], { type: "image/jpeg" })];
  camera.listeners.change();
  const preview = document.querySelector("#analysisPreview");
  assert.equal(preview.style.display, "block");
  assert.match(preview.dataset.objectUrl, /^blob:/);
  gallery.files = [new Blob(["gallery"], { type: "image/png" })];
  gallery.listeners.change();
  assert.equal(preview.style.display, "block");
  assert.match(preview.dataset.objectUrl, /^blob:/);
});

test("Trainingswerte werden beim Rendern als Attributinhalt maskiert", () => {
  const { api } = createAppContext({
    "training-A": { 0: { reps1: `"><img src=x onerror=alert(1)>` } }
  });
  const html = api.trainingPage("A");
  assert.doesNotMatch(html, /<img src=x/);
  assert.match(html, /&quot;&gt;&lt;img/);
});

test("Leere Trainingsfelder löschen zuvor gespeicherte Werte", () => {
  const reps = { value: "", dataset: { ex: "0", field: "reps1" } };
  const { values, elements } = createAppContext({
    "training-A": { 0: { reps1: "10", weight1: "20" } }
  }, {
    hash: "#/tag-a",
    collections: { "[data-ex]": [reps], "[data-cali]": [] }
  });
  elements.get("#saveTraining").listeners.click();
  const saved = JSON.parse(values.get("training-A"));
  assert.equal(saved[0].reps1, "");
  assert.equal(saved[0].weight1, "20");
});

test("Ungültige Trainingswerte werden nicht als absolvierte Einheit gespeichert", () => {
  const reps = { value: "101", dataset: { ex: "0", field: "reps1" } };
  const { values, elements } = createAppContext({}, {
    hash: "#/tag-a",
    collections: { "[data-ex]": [reps], "[data-cali]": [] }
  });
  elements.get("#saveTraining").listeners.click();
  assert.equal(values.has("training-A"), false);
  assert.equal(values.has("trainingLogs"), false);
});

test("Beschädigte Trainingshistorie und ungültige Datumswerte crashen die Fortschrittsseite nicht", () => {
  const { api } = createAppContext({
    trainingLogs: { "not-a-date": { letter: "<img src=x>" }, "2027-01-01": { letter: "A" } },
    weights: { "2027-02-31": 100 },
    measurements: { "not-a-date": { waist: "<script>" } }
  });
  const html = api.progressPage();
  assert.match(html, /01\.01\./);
  assert.doesNotMatch(html, /<img src=x/);
  assert.doesNotMatch(html, /<script>/);
});

test("Gewichtsdiagramm stellt Messwerte zusätzlich als Screenreader-Tabelle bereit", () => {
  const { api } = createAppContext();
  const html = api.weightChart({ "2027-01-01": 105 });
  assert.match(html, /class="visually-hidden"/);
  assert.match(html, /2027-01-01/);
  assert.match(html, /105 kg/);
});

test("Alle App-Seiten rendern mit leerem lokalem Speicher", () => {
  const { api } = createAppContext();
  for (const html of [
    api.home(),
    api.trainingPage("A"),
    api.trainingPage("B"),
    api.trainingPage("C"),
    api.endurance(),
    api.pushupChallengePage("2027-01-01"),
    api.weightPage(),
    api.progressPage(),
    api.testPage(),
    api.safety(),
    api.privacyPage(),
    api.analysisPage(),
    api.remindersPage(),
    api.dataPage()
  ]) {
    assert.equal(typeof html, "string");
    assert.ok(html.length > 0);
  }
});
