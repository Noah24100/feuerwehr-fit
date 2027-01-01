const START = new Date("2027-01-01T00:00:00");
const CHALLENGE_DAYS = 365;
const CHALLENGE_START = "2027-01-01";

const exercises = {
  A: [
    ["Goblet-Kniebeuge", "Hantel mit beiden Händen vor der Brust, Gesäß nach hinten unten, aufstehen. Rücken gerade, Fersen am Boden.", "Beine"],
    ["Ausfallschritt rückwärts", "Großen Schritt nach hinten, beide Knie beugen und zurückdrücken. Je Bein zählen.", "Beine"],
    ["Step-ups", "Mit einem Fuß auf eine stabile Stufe steigen, hochdrücken, langsam absteigen. Je Bein zählen.", "Beine"],
    ["Bankdrücken", "Rücklings auf der Bank, Hanteln neben die Brust und gerade nach oben drücken.", "Brust"],
    ["Liegestütze erhöht", "Hände auf die feste, rutschfeste Bank. Körper gerade, Brust zur Kante senken und hochdrücken.", "Brust"],
    ["Unterarmstütz", "Auf Unterarmen und Zehen: 3 × 20–40 Sekunden halten. Bauch anspannen.", "Core"]
  ],
  B: [
    ["Einarmiges Rudern", "Eine Hand und ein Knie auf die Bank, die Hantel zur Hüfte ziehen. Je Arm zählen.", "Rücken"],
    ["Vorgebeugtes Rudern", "Oberkörper mit geradem Rücken nach vorn, beide Hanteln zum Bauch ziehen.", "Rücken"],
    ["Schulterdrücken", "Aufrecht sitzen und Hanteln von Schulterhöhe über den Kopf drücken.", "Schultern"],
    ["Seitheben", "Leichte Hanteln mit fast gestreckten Armen seitlich bis Schulterhöhe heben.", "Schultern"],
    ["Langhang", "Mit Füßen am Boden mittragen: 3 × 15–30 Sekunden hängen.", "Griffkraft"],
    ["Schultertippen an der Bank", "Liegestützposition, abwechselnd die gegenüberliegende Schulter antippen: 3 × 15 Sekunden.", "CKCU"]
  ],
  C: [
    ["Rumänisches Kreuzheben", "Hanteln vor den Oberschenkeln, Hüfte nach hinten, Knie leicht gebeugt, Rücken gerade.", "Gesäß"],
    ["Hip Thrust", "Schulterblätter an die Bank, Hantel auf die Hüfte. Hüfte anheben und Gesäß anspannen.", "Gesäß"],
    ["Bizeps-Curls", "Ellbogen am Körper halten und Hanteln zu den Schultern beugen.", "Arme"],
    ["Trizepsdrücken", "Eine Hantel mit beiden Händen hinter den Kopf senken und wieder hochstrecken.", "Arme"],
    ["Beugehang mit Fußstütze", "Handflächen zu dir, Kinn über der Stange: 3 × 10–20 Sekunden halten.", "Griffkraft"],
    ["Koffertragen", "Eine Hantel seitlich tragen und aufrecht 30 m gehen, dann Seite wechseln.", "Griffkraft"]
  ]
};

const calisthenics = {
  A: [
    ["Kniebeuge zur Bank", "Vor der Bank stehen, Gesäß absenken, bis es sie berührt, wieder aufstehen.", "8–15 Wiederholungen"],
    ["Mountain Climber erhöht", "Hände auf die festgestellte Bank, abwechselnd die Knie langsam zur Brust ziehen.", "20 Sekunden"]
  ],
  B: [
    ["Schulterblattziehen", "An der Stange hängen, Füße am Boden. Mit gestreckten Armen die Schultern nach unten ziehen und langsam lösen.", "5–8 Wiederholungen"],
    ["Superman", "Auf dem Bauch liegen, Arme und Beine leicht anheben und 2 Sekunden halten.", "8–12 Wiederholungen"]
  ],
  C: [
    ["Bank-Dips", "Mit den Händen hinter dir auf die Bankkante stützen, Füße am Boden, Ellbogen leicht beugen und strecken.", "5–10 Wiederholungen; bei Schulterschmerz weglassen"],
    ["Dead Bug", "Auf dem Rücken liegen, Arme nach oben, Knie angewinkelt. Gegengleich Arm und Bein strecken; unterer Rücken bleibt am Boden.", "6–10 je Seite"]
  ]
};

const nav = [
  ["#", "🏠", "Start"],
  ["#/tag-a", "A", "Tag A · Beine + Brust"],
  ["#/tag-b", "B", "Tag B · Rücken + Schultern"],
  ["#/tag-c", "C", "Tag C · Gesäß + Arme"],
  ["#/ausdauer", "♢", "Ausdauer + Schwimmen"],
  ["#/liegestuetz-challenge", "365", "365-Tage-Liegestütz-Challenge"],
  ["#/gewicht", "⚖", "Gewicht"],
  ["#/fortschritt", "✓", "Fortschritt"],
  ["#/analyse", "KI", "Screenshot-Auswertung"],
  ["#/erinnerungen", "●", "Erinnerungen"],
  ["#/daten", "⇧", "Daten sichern / importieren"],
  ["#/test", "◎", "Testanforderungen"],
  ["#/sicherheit", "!", "Sicherheit"]
];

const app = document.querySelector("#app");
const sidebar = document.querySelector("#sidebar");
const overlay = document.querySelector("#overlay");
const menuButton = document.querySelector("#menuButton");
document.querySelector("#mainNav").innerHTML = nav.map(([href, icon, label]) =>
  `<a class="nav-link" href="${href}"><span class="nav-icon">${icon}</span><span>${label}</span></a>`
).join("");

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function todayISO() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}
function deDate(date) {
  return new Date(date + "T00:00:00").toLocaleDateString("de-DE", { weekday:"short", day:"2-digit", month:"2-digit" });
}
function toast(message) {
  const el = document.querySelector("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2200);
}
function isDesktopLayout() {
  return Boolean(window.matchMedia && window.matchMedia("(min-width: 760px)").matches);
}
function closeMenu() {
  sidebar.classList.remove("open");
  overlay.classList.remove("open");
  sidebar.inert = !isDesktopLayout();
  menuButton.setAttribute("aria-expanded", "false");
}
sidebar.inert = !isDesktopLayout();
window.addEventListener("resize", () => {
  if (!isDesktopLayout()) {
    if (!sidebar.classList.contains("open")) sidebar.inert = true;
    return;
  }
  closeMenu();
});
menuButton.addEventListener("click", () => {
  sidebar.inert = false;
  sidebar.classList.add("open");
  overlay.classList.add("open");
  menuButton.setAttribute("aria-expanded", "true");
  sidebar.querySelector("a")?.focus();
});
overlay.addEventListener("click", () => {
  closeMenu();
  menuButton.focus();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && sidebar.classList.contains("open")) {
    closeMenu();
    menuButton.focus();
  }
});

function setWeek(date) {
  const ms = date - START;
  return Math.max(1, Math.floor(ms / (7 * 86400000)) + 1);
}
function getNextTraining() {
  const now = new Date();
  const start = now < START ? START : new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let i=0;i<30;i++) {
    const d = new Date(start); d.setDate(start.getDate()+i);
    const day = d.getDay();
    if ([1,3,5].includes(day)) return d;
  }
  return START;
}
function categoryForDate(date) {
  if (date < START) return null;
  if (![1,3,5].includes(date.getDay())) return null;

  let count = 0;
  const cursor = new Date(START);
  while (cursor <= date) {
    if ([1,3,5].includes(cursor.getDay())) count++;
    cursor.setDate(cursor.getDate() + 1);
  }
  return ["A","B","C"][(count - 1) % 3];
}

function challengeDayForDate(date) {
  if (!isISODate(date)) return 0;
  const day = (Date.parse(`${date}T00:00:00Z`) - Date.parse(`${CHALLENGE_START}T00:00:00Z`)) / 86400000 + 1;
  return Number.isInteger(day) && day >= 1 && day <= CHALLENGE_DAYS ? day : 0;
}

function challengeDateForDay(day) {
  if (!Number.isInteger(day) || day < 1 || day > CHALLENGE_DAYS) return null;
  return new Date(Date.parse(`${CHALLENGE_START}T00:00:00Z`) + (day - 1) * 86400000)
    .toISOString()
    .slice(0, 10);
}

function home() {
  const weights = read("weights", {});
  const weightEntries = Object.entries(weights)
    .filter(([date, value]) => isISODate(date) &&
      (typeof value === "number" || (typeof value === "string" && value.trim() !== "")) &&
      Number.isFinite(Number(value)) && Number(value) >= 40 && Number(value) <= 300)
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .map(([, value]) => Number(value));
  const startWeight = weightEntries.length ? weightEntries[0] : null;
  const latestWeight = weightEntries.length ? weightEntries.at(-1) : null;
  const logs = read("trainingLogs", {});
  const logCount = Object.entries(logs)
    .filter(([date, entry]) => isISODate(date) && isRecord(entry) && ["A", "B", "C"].includes(entry.letter))
    .length;
  const completedSessions = Math.min(logCount, 24);
  const trainingProgress = Math.min(100, Math.round(completedSessions / 24 * 100));
  const week = setWeek(new Date());
  const next = getNextTraining();
  const cat = categoryForDate(next) || "A";
  return `
    <div class="page-head"><div><p class="eyebrow">Trainingsjahr 2027</p><h1>Guten Tag!</h1></div></div>
    <div class="grid">
      <section class="card hero">
        <p class="eyebrow" style="color:#fca5a5">Nächstes Training</p>
        <h1>${next.toLocaleDateString("de-DE",{weekday:"long",day:"2-digit",month:"2-digit"})} · Tag ${cat}</h1>
        <p>60–75 Minuten · 5 Minuten rudern, 3 Sätze je Übung und 90 Sekunden Pause.</p>
        <a class="button" style="display:inline-grid;place-items:center;text-decoration:none" href="#/tag-${cat.toLowerCase()}">Training öffnen</a>
      </section>
      <section class="card">
        <h2>Trainingsziel</h2>
        <div class="stats grid" style="grid-template-columns:repeat(3,1fr)">
          <div class="stat"><strong>${latestWeight ? latestWeight+" kg" : "–"}</strong><span>Aktuell</span></div>
          <div class="stat"><strong>${startWeight && latestWeight ? (startWeight-latestWeight).toFixed(1)+" kg" : "–"}</strong><span>Verlust</span></div>
          <div class="stat"><strong>${logCount}</strong><span>Einheiten</span></div>
        </div>
        <div style="margin-top:14px" class="progress" role="progressbar" aria-label="Trainingsziel: 24 Einheiten in acht Wochen" aria-valuemin="0" aria-valuemax="24" aria-valuenow="${completedSessions}" aria-valuetext="${completedSessions} von 24 Einheiten"><span style="width:${trainingProgress}%"></span></div>
        <p class="muted" style="margin:10px 0 0">${completedSessions} von 24 Einheiten · Realistisches Etappenziel: 100–104 kg nach 8 Wochen.</p>
      </section>
    </div>
    <h2 style="margin-top:20px">Trainingsbereiche</h2>
    <div class="grid category-grid">
      ${categoryCard("a","A","Beine + Brust","Kniebeuge, Step-ups, Bankdrücken")}
      ${categoryCard("b","B","Rücken + Schultern","Rudern, Schulterdrücken, Langhang")}
      ${categoryCard("c","C","Gesäß + Arme","Kreuzheben, Hip Thrust, Curls")}
      ${cardLink("ausdauer","♢","Ausdauer + Wasser","Laufen, Rudern, Schwimmen")}
      ${cardLink("liegestuetz-challenge","365","365-Tage-Challenge","Jeden Tag eine Liegestütze mehr")}
    </div>
  `;
}
function categoryCard(id, letter, title, subtitle) {
  return `<a class="card category-card" href="#/tag-${id}"><span class="category-letter">${letter}</span><div><strong>${title}</strong><p>${subtitle}</p></div></a>`;
}
function cardLink(id, icon, title, subtitle) {
  return `<a class="card category-card" href="#/${id}"><span class="category-letter">${icon}</span><div><strong>${title}</strong><p>${subtitle}</p></div></a>`;
}

function trainingPage(letter) {
  const key = `training-${letter}`;
  const today = todayISO();
  const saved = read(key, {});
  return `
    <div class="page-head"><div><p class="eyebrow">Krafttraining</p><h1>Tag ${letter}</h1></div><span class="badge" id="completeBadge"></span></div>
    <div class="card">
      <strong>Standardablauf</strong>
      <p class="muted" style="margin:6px 0 0">5 Minuten locker rudern · Kraftteil · Ausdauer · je Übung 3 × 8–12 · 90 Sekunden Pause</p>
    </div>
    <div class="training-list">
      ${exercises[letter].map((ex,i) => {
        const exKey = i;
        const exSaved = saved[exKey] || {};
        return `<details class="exercise" ${i===0?"open":""}>
          <summary><span>${ex[0]}</span><span class="badge">${ex[2]}</span></summary>
          <div class="exercise-body">
            <p>${ex[1]}</p>
            <div class="set-grid">
              ${[1,2,3].map(n=>`<div class="field"><label for="training-${letter}-${exKey}-reps${n}">Satz ${n} · Wiederholungen</label><input id="training-${letter}-${exKey}-reps${n}" type="number" inputmode="numeric" min="0" max="100" data-ex="${exKey}" data-field="reps${n}" value="${escapeHTML(exSaved["reps"+n] || "")}" placeholder="8–12"></div>`).join("")}
            </div>
            <div class="set-grid" style="margin-top:8px">
              ${[1,2,3].map(n=>`<div class="field"><label for="training-${letter}-${exKey}-weight${n}">Satz ${n} · Gewicht kg</label><input id="training-${letter}-${exKey}-weight${n}" type="number" inputmode="decimal" min="0" step="0.5" data-ex="${exKey}" data-field="weight${n}" value="${escapeHTML(exSaved["weight"+n] || "")}" placeholder="kg"></div>`).join("")}
            </div>
          </div>
        </details>`;
      }).join("")}
    </div>
    <h2 style="margin-top:18px">Calisthenics · 2–3 Sätze</h2>
    <div class="training-list">
      ${calisthenics[letter].map((ex,i) => `
        <details class="exercise">
          <summary><span>${ex[0]}</span><span class="badge">Calisthenics</span></summary>
          <div class="exercise-body">
            <p>${ex[1]}</p>
            <div class="set-grid">
              ${[1,2,3].map(n=>`<div class="field"><label for="calisthenics-${letter}-${i}-set${n}">Satz ${n} · Wiederholungen / Zeit</label><input id="calisthenics-${letter}-${i}-set${n}" type="text" inputmode="decimal" maxlength="80" data-cali="${i}" data-field="set${n}" value="${escapeHTML((saved["cali-"+i]||{})["set"+n] || "")}" placeholder="${ex[2]}"></div>`).join("")}
            </div>
          </div>
        </details>
      `).join("")}
    </div>
    <div class="card" style="margin-top:12px">
      <h3>Steigerung</h3>
      <p class="muted" style="margin-bottom:0">Liegestütze an immer niedrigerer, stabiler Unterlage, bis sie am Boden klappen. Ab etwa Woche 9, wenn die Stange dein Gewicht sicher trägt: oben am Klimmzug starten und in 3–5 Sekunden ablassen.</p>
    </div>
    <div class="action-row">
      <button class="button" id="saveTraining">Training speichern</button>
      <button class="button secondary" id="savePdf">Woche drucken</button>
    </div>
  `;
}

function endurance() {
  return `
    <div class="page-head"><div><p class="eyebrow">Ausdauer</p><h1>Ausdauer + Schwimmen</h1></div></div>
    <div class="card">
      <h2>Wochenplan</h2>
      <table class="week-table"><thead><tr><th>Tag</th><th>Einheit</th></tr></thead><tbody>
        <tr><th scope="row">Montag</th><td>Krafttraining A, B oder C</td></tr>
        <tr><th scope="row">Mittwoch</th><td>Nächster Krafttrainingstag in der Reihenfolge</td></tr>
        <tr><th scope="row">Freitag</th><td>Nächster Krafttrainingstag in der Reihenfolge</td></tr>
        <tr><th scope="row">Sonntag</th><td>Wiegen und lockeres Schwimmen; Pausen und Hundespaziergänge nach Bedarf</td></tr>
        <tr><th scope="row">Di / Do / Sa</th><td>Erholung, Spaziergänge locker halten</td></tr>
      </tbody></table>
      <p class="muted">Der Plan startet am 01.01.2027 mit Starttest und Tag A. Danach folgt am 04.01. Tag B, am 06.01. Tag C und anschließend A–B–C im Wechsel.</p>
    </div>
    <div class="card">
      <h2>Zügige Ausdauer nach dem Kraftteil · 20 Minuten</h2>
      <table class="week-table"><tr><th>Woche</th><th>Training</th></tr>
        <tr><td>1–3</td><td>Zügig gehen mit Steigung, Rudern oder Stepper</td></tr>
        <tr><td>4–6</td><td>1 Minute joggen, 2 Minuten gehen</td></tr>
        <tr><td>7–8</td><td>3 Minuten joggen, 2 Minuten gehen</td></tr>
      </table>
      <p class="muted">Nur joggen, wenn die Gelenke schmerzfrei sind. Bei Beschwerden auf gelenkschonendes Gehen, Rudern oder Stepper wechseln.</p>
    </div>
    <div class="card">
      <h2>Sonntag im Schwimmbad · ungefähr 2 Stunden insgesamt</h2>
      <p>Plane 10 Minuten zum Umziehen und Duschen vor dem Schwimmen, 90 Minuten im Wasser und 20 Minuten zum anschließenden Duschen und Umziehen. Die Bahnen sind für ein 25-m-Becken gerechnet. Schwimme locker in einem Tempo, bei dem du noch kurze Sätze sprechen kannst. Pausen gehören dazu; beende die Einheit nach 90 Minuten Wasserzeit oder früher, wenn du erschöpft bist. Trinkflasche mitnehmen.</p>
    </div>
    <div class="card">
      <h2>90 Minuten Wasserzeit nach Woche</h2>
      <div class="table-wrap"><table class="week-table">
        <thead><tr><th scope="col">Block</th><th scope="col">Woche 1–3<br>03.01.–17.01.</th><th scope="col">Woche 4–6<br>24.01.–07.02.</th><th scope="col">Woche 7–8<br>14.02.–28.02.</th></tr></thead>
        <tbody>
          <tr><th scope="row">Einschwimmen · 10 Min.</th><td>4 lockere Bahnen</td><td>6 lockere Bahnen</td><td>8 lockere Bahnen</td></tr>
          <tr><th scope="row">Beine mit Brett · 15 Min.</th><td>4 Bahnen Kraulbeine, 4 Bahnen Brustbeine; 30 Sek. Pause</td><td>6 Bahnen Kraulbeine, 4 Bahnen Brustbeine; 30 Sek. Pause</td><td>6 Bahnen Kraulbeine, 6 Bahnen Brustbeine; 20 Sek. Pause</td></tr>
          <tr><th scope="row">Technik · 15 Min.</th><td>4 Bahnen Atmen mit Brett, 4 Bahnen Einarm-Kraul</td><td>4 Bahnen Einarm-Kraul, 4 Bahnen Arme mit Brett</td><td>4 Bahnen Einarm-Kraul, 6 Bahnen Arme mit Brett</td></tr>
          <tr><th scope="row">Ausdauer · 25 Min.</th><td>6 × 1 Bahn Brust oder Kraul; 30–45 Sek. Pause</td><td>2 Runden mit je 4 × 50 m; 45 Sek. Pause, 3 Min. zwischen den Runden</td><td>200 m am Stück versuchen, danach 4 × 50 m</td></tr>
          <tr><th scope="row">Wasserkraft · 15 Min.</th><td>2 Runden</td><td>3 Runden</td><td>3 Runden</td></tr>
          <tr><th scope="row">Ausschwimmen · 10 Min.</th><td>2–4 Bahnen ganz locker</td><td>2–4 Bahnen ganz locker</td><td>2–4 Bahnen ganz locker</td></tr>
        </tbody>
      </table></div>
    </div>
    <div class="card">
      <h2>Technik und Wasserkraft</h2>
      <ul>
        <li><strong>Kraulbeine:</strong> Brett mit gestreckten Armen halten; kleine, schnelle Beinschläge aus der Hüfte, Füße locker.</li>
        <li><strong>Brustbeine:</strong> Fersen zum Gesäß, Füße nach außen drehen und im Bogen schließen. Bei Knieschmerz weglassen.</li>
        <li><strong>Atmen mit Brett:</strong> Mit Kraulbeinen unter Wasser ausatmen, zum Einatmen den Kopf seitlich drehen und die Seite wechseln.</li>
        <li><strong>Einarm-Kraul:</strong> Eine Hand bleibt am Brett, der andere Arm macht den Zug; nach jeder Bahn wechseln.</li>
        <li><strong>Arme mit Brett:</strong> Brett zwischen die Oberschenkel klemmen und nur mit den Armen schwimmen.</li>
      </ul>
      <p>Eine Wasserkraftrunde im brusttiefen Wasser: Brett mit beiden Händen unter Wasser von der Brust wegdrücken und heranziehen (10–15-mal), 2 Minuten zügig Wassergehen mit Kniehub, 12–15 Kniebeugen und 8–12 Liegestütze am Beckenrand.</p>
    </div>
    <div class="card health-note">
      <h2>Sicherheit im Wasser</h2>
      <p>Schwimme nur bei anwesender Badeaufsicht. Ein Schwimmbrett ist keine Rettungshilfe. Tauchen nur unter Aufsicht und nie allein. Wenn du noch keine Bahn sicher ohne Brett schwimmst, bleib im stehtiefen Bereich und nimm zuerst Schwimmunterricht. Übungen mit Brett ersetzen keine Schwimmaufsicht.</p>
    </div>
  `;
}

function pushupChallengePage(date = todayISO()) {
  const day = challengeDayForDate(date);
  const stored = read("pushupChallenge", {});
  const entries = isRecord(stored) ? stored : {};
  const completedDays = Object.entries(entries).filter(([entryDate, reps]) => {
    const target = challengeDayForDate(entryDate);
    return target > 0 && Number.isInteger(Number(reps)) && Number(reps) >= target && Number(reps) <= 1000;
  }).length;
  const totalReps = Object.entries(entries).reduce((total, [entryDate, reps]) => {
    if (!challengeDayForDate(entryDate) || !Number.isInteger(Number(reps)) || Number(reps) < 0 || Number(reps) > 1000) return total;
    return total + Number(reps);
  }, 0);
  let streak = 0;
  for (let offset = day; offset > 0; offset--) {
    const entryDate = challengeDateForDay(offset);
    const reps = Number(entries[entryDate]);
    if (!entryDate || !Number.isInteger(reps) || reps < offset || reps > 1000) break;
    streak++;
  }
  const savedReps = Object.prototype.hasOwnProperty.call(entries, date) ? escapeHTML(entries[date]) : "";
  const completion = Math.min(100, Math.round(completedDays / CHALLENGE_DAYS * 100));
  return `
    <div class="page-head"><div><p class="eyebrow">Tägliche Herausforderung</p><h1>365-Tage-Liegestütz-Challenge</h1></div><span class="badge">${day ? `Tag ${day} von 365` : "2027"}</span></div>
    <section class="card hero challenge-hero">
      <p class="eyebrow" style="color:#fca5a5">Dein heutiges Ziel</p>
      ${day
        ? `<h2>Tag ${day}: ${day} Liegestütze</h2><p>01.01.2027 = 1 Liegestütze, 02.01. = 2 und so weiter bis 31.12.2027 = 365.</p>`
        : `<h2>Die Challenge läuft vom 01.01. bis 31.12.2027.</h2><p>Die 365-Tage-Runde ist für 2027 terminiert.</p>`}
    </section>
    <div class="grid stats">
      <section class="card stat"><strong>${completedDays}</strong><span>abgeschlossene Tage</span></section>
      <section class="card stat"><strong>${streak}</strong><span>Tage in Folge</span></section>
      <section class="card stat"><strong>${totalReps}</strong><span>erfasste Liegestütze</span></section>
    </div>
    <div class="card">
      <h2>Heutigen Fortschritt eintragen</h2>
      ${day ? `
        <p>Trage die Liegestütze ein, die du heute tatsächlich geschafft hast. Du kannst sie auf mehrere saubere Sätze verteilen.</p>
        <div class="field"><label for="challengeReps">Heute geschafft (Ziel: ${day})</label><input id="challengeReps" type="number" inputmode="numeric" min="0" max="1000" step="1" value="${savedReps}" placeholder="${day}"></div>
        <div class="action-row"><button class="button" id="saveChallenge">Tagesfortschritt speichern</button></div>
      ` : `<p class="muted">Für dieses Datum ist kein Challenge-Tag aktiv.</p>`}
      <div style="margin-top:14px" class="progress" role="progressbar" aria-label="Abgeschlossene Tage der Liegestütz-Challenge" aria-valuemin="0" aria-valuemax="365" aria-valuenow="${completedDays}" aria-valuetext="${completedDays} von 365 Tagen"><span style="width:${completion}%"></span></div>
      <p class="muted">${completedDays} von 365 Tagen vollständig geschafft.</p>
    </div>
    <div class="card health-note">
      <h2>Gesundheit geht vor</h2>
      <p>Wärme dich auf, nutze eine saubere und für dich passende Liegestütz-Variante und teile hohe Wiederholungszahlen in Sätze mit Pausen auf. Bei Schmerz, Schwindel oder ungewöhnlicher Atemnot abbrechen. Versäumte Wiederholungen nicht zusätzlich am Folgetag nachholen; passe die Challenge an deine Belastbarkeit an und hol bei gesundheitlichen Fragen ärztlichen Rat ein.</p>
    </div>
  `;
}

const weightDates = [
  ["2027-01-01","01.01. Start"],["2027-01-03","03.01."],["2027-01-10","10.01."],["2027-01-17","17.01."],
  ["2027-01-24","24.01."],["2027-01-31","31.01."],["2027-02-07","07.02."],["2027-02-14","14.02."],
  ["2027-02-21","21.02."],["2027-02-28","28.02."]
];
function weightPage() {
  const weights = read("weights", {});
  return `
    <div class="page-head"><div><p class="eyebrow">Tracking</p><h1>Gewicht</h1></div></div>
    <div class="card">
      <h2>Neue Gewichtsmessung hinzufügen</h2>
      <div class="set-grid">
        <div class="field"><label for="newWeightDate">Datum</label><input id="newWeightDate" type="date" value="${todayISO()}"></div>
        <div class="field"><label for="newWeightValue">Gewicht (kg)</label><input id="newWeightValue" type="number" inputmode="decimal" min="40" max="300" step="0.1" placeholder="z. B. 104.5"></div>
      </div>
      <div class="action-row"><button class="button" id="addWeightMeasurement">Gewicht hinzufügen</button></div>
    </div>
    <div class="card">
      <h2>Sonntag wiegen</h2>
      <p class="muted">Nach dem Toilettengang, vor Frühstück und Schwimmen. Schwankungen sind normal — entscheidend ist der Trend.</p>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Datum</th><th>Gewicht (kg)</th></tr></thead>
        <tbody>${weightDates.map(([iso,label])=>`
          <tr><td>${label}</td><td><input class="weight-input" type="number" inputmode="decimal" min="40" max="300" step="0.1" data-date="${iso}" aria-label="Gewicht am ${label}" value="${escapeHTML(weights[iso] || "")}" placeholder="kg"></td></tr>
        `).join("")}</tbody>
      </table></div>
      <div class="action-row"><button class="button" id="saveWeights">Gewicht speichern</button></div>
    </div>
  `;
}

function progressPage() {
  const weights = read("weights", {});
  const logs = read("trainingLogs", {});
  const measurementKeys = ["2027-01-01","2027-01-29","2027-02-26"];
  const measurements = read("measurements", {});
  const storedCustomProgress = read("customProgress", []);
  const customProgress = (Array.isArray(storedCustomProgress) ? storedCustomProgress : [])
    .filter(entry => isRecord(entry) && typeof entry.id === "string" &&
      isISODate(entry.date) && typeof entry.name === "string" && typeof entry.value === "string")
    .sort((a,b) => b.date.localeCompare(a.date));
  const doneDates = Object.entries(logs)
    .filter(([date, entry]) => isISODate(date) && isRecord(entry) && ["A", "B", "C"].includes(entry.letter))
    .map(([date]) => date)
    .sort();
  const storedMeasurements = isRecord(measurements) ? measurements : {};
  const storedWeights = isRecord(weights) ? weights : {};
  const measurementDates = [...new Set([...measurementKeys,...Object.keys(storedMeasurements),...Object.keys(storedWeights)])]
    .filter(date => {
      if (!isISODate(date)) return false;
      const values = storedMeasurements[date];
      return (storedWeights[date] !== undefined && storedWeights[date] !== "") ||
        (isRecord(values) && Object.values(values).some(value => value !== undefined && value !== null && value !== ""));
    })
    .sort((a,b) => b.localeCompare(a));
  const displayMetric = (value,suffix="") =>
    value !== undefined && value !== null && value !== ""
      ? `${escapeHTML(value)}${suffix}`
      : "–";
  return `
    <div class="page-head"><div><p class="eyebrow">Übersicht</p><h1>Fortschritt</h1></div><button class="button small" id="showCustomProgress">+ Fortschritt</button></div>
    <div class="grid">
      <section class="card phase-card"><h3>Etappe 4 Wochen</h3><strong>3–5 kg weniger</strong></section>
      <section class="card phase-card"><h3>Etappe 8 Wochen</h3><strong>6–10 kg weniger</strong></section>
    </div>
    <div class="card">
      <h2>Gewichtstrend</h2>
      ${weightChart(weights)}
    </div>
    <div class="card" id="customProgressSection">
      <h2>Fortschritt hinzufügen</h2>
      <p class="muted">Standardwerte und einen eigenen Messwert kannst du gemeinsam speichern. Für weitere eigene Messungen einfach erneut hinzufügen.</p>
      <div class="set-grid">
        <div class="field"><label for="progressDate">Datum</label><input id="progressDate" type="date" value="${todayISO()}"></div>
        <div class="field"><label for="progressWeight">Gewicht (kg)</label><input id="progressWeight" type="number" inputmode="decimal" min="40" max="300" step="0.1" placeholder="optional"></div>
        <div class="field"><label for="progressWaist">Bauchumfang (cm)</label><input id="progressWaist" type="number" inputmode="decimal" min="0" step="0.1" placeholder="optional"></div>
        <div class="field"><label for="progressPushups">Erhöhte Liegestütze</label><input id="progressPushups" type="number" inputmode="numeric" min="0" step="1" placeholder="optional"></div>
        <div class="field"><label for="progressHang">Hängezeit (Sek.)</label><input id="progressHang" type="number" inputmode="decimal" min="0" step="0.1" placeholder="optional"></div>
        <div class="field"><label for="progressWalk">2 km Gehen (Min.)</label><input id="progressWalk" type="number" inputmode="decimal" min="0" step="0.1" placeholder="optional"></div>
        <div class="field"><label for="customProgressName">Eigener Messwert (optional)</label><input id="customProgressName" type="text" maxlength="60" placeholder="z. B. Schwimmstrecke"></div>
        <div class="field"><label for="customProgressValue">Ergebnis</label><input id="customProgressValue" type="text" inputmode="decimal" maxlength="40" placeholder="z. B. 200"></div>
        <div class="field"><label for="customProgressUnit">Einheit</label><input id="customProgressUnit" type="text" maxlength="20" placeholder="z. B. Meter oder Sekunden"></div>
      </div>
      <div class="field" style="margin-top:10px"><label for="customProgressNote">Notiz (optional)</label><input id="customProgressNote" type="text" maxlength="160" placeholder="Zusätzliche Details"></div>
      <div class="action-row"><button class="button" id="addProgressEntry">Fortschritt speichern</button></div>
    </div>
    <div class="card">
      <h2>Erfasste Fortschrittswerte</h2>
      ${measurementDates.length ? `<div class="table-wrap"><table>
        <thead><tr><th>Datum</th><th>Gewicht</th><th>Bauch</th><th>Liegestütze</th><th>Hängezeit</th><th>2 km</th></tr></thead>
        <tbody>${measurementDates.map(date => {
          const values = isRecord(storedMeasurements[date]) ? storedMeasurements[date] : {};
          return `<tr>
            <td>${deDate(date)}</td>
            <td>${displayMetric(storedWeights[date]," kg")}</td>
            <td>${displayMetric(values.waist," cm")}</td>
            <td>${displayMetric(values.pushups)}</td>
            <td>${displayMetric(values.hang," s")}</td>
            <td>${displayMetric(values.walk," min")}</td>
          </tr>`;
        }).join("")}</tbody>
      </table></div>` : `<p class="muted">Noch keine Fortschrittsmessung eingetragen.</p>`}
    </div>
    <div class="card">
      <h2>Zusätzliche Fortschrittswerte</h2>
      <div style="margin-top:14px">
        ${customProgress.length ? customProgress.map(entry => `
          <div class="card" style="padding:12px">
            <div class="check-row" style="justify-content:space-between">
              <span><strong>${escapeHTML(entry.name)}</strong> · ${escapeHTML(entry.value)} ${escapeHTML(entry.unit || "")}<br><span class="muted">${deDate(entry.date)}${entry.note ? ` · ${escapeHTML(entry.note)}` : ""}</span></span>
              <button class="button secondary small" data-custom-progress-delete="${escapeHTML(entry.id)}">Löschen</button>
            </div>
          </div>
        `).join("") : `<p class="muted">Noch keine eigenen Werte hinzugefügt.</p>`}
      </div>
    </div>
    <div class="card">
      <h2>Trainingshistorie</h2>
      ${doneDates.length ? doneDates.reverse().map(date=>`<div class="check-row"><span class="badge done">✓</span><span>${deDate(date)} · Tag ${logs[date].letter}</span></div>`).join("") : `<p class="muted">Noch kein Training gespeichert.</p>`}
    </div>
  `;
}
function weightChart(weights) {
  const entries = Object.entries(weights)
    .filter(([date, value]) => isISODate(date) && Number.isFinite(Number(value)) && Number(value) >= 40 && Number(value) <= 300)
    .sort(([dateA],[dateB]) => dateA.localeCompare(dateB))
    .map(([iso,value]) => [iso, new Date(iso+"T00:00:00").toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"}),Number(value)]);
  if (!entries.length) return `<p class="muted">Noch keine Gewichte eingetragen.</p>`;
  const values = entries.map(([, ,v])=>v);
  const min = Math.min(...values)-1, max = Math.max(...values)+1;
  return `<div aria-hidden="true">
    <div style="display:flex;align-items:end;gap:6px;height:160px;border-bottom:1px solid var(--line);padding:10px 4px 0">
      ${entries.map(([,label,value])=>`<div style="flex:1;height:${Math.max(8,(value-min)/(max-min)*130)}px;background:#ef4444;border-radius:6px 6px 0 0;position:relative" title="${label}: ${value} kg"><span style="position:absolute;top:-22px;left:50%;transform:translateX(-50%);font-size:11px;white-space:nowrap">${value}</span></div>`).join("")}
    </div><div style="display:flex;gap:6px;padding-top:6px">${entries.map(([,label])=>`<span style="flex:1;text-align:center;font-size:9px">${label.split(" ")[0]}</span>`).join("")}</div>
  </div><table class="visually-hidden"><caption>Gewichtsmessungen mit Datum</caption><thead><tr><th scope="col">Datum</th><th scope="col">Gewicht</th></tr></thead><tbody>
    ${entries.map(([date,,value])=>`<tr><th scope="row">${date}</th><td>${value} kg</td></tr>`).join("")}
  </tbody></table>`;
}

function testPage() {
  return `
    <div class="page-head"><div><p class="eyebrow">Zielwerte</p><h1>Testanforderungen</h1></div></div>
    <div class="card"><h2>Wiesbaden</h2><div class="table-wrap"><table>
      <tr><td>3.000 m</td><td><strong>15:00 Minuten</strong></td></tr>
      <tr><td>Liegestütze</td><td><strong>12 Wiederholungen</strong></td></tr>
      <tr><td>Beugehang</td><td><strong>45 Sekunden</strong></td></tr>
      <tr><td>Wechselsprünge</td><td><strong>42 in 30 Sekunden</strong></td></tr>
      <tr><td>CKCU</td><td><strong>23 in 15 Sekunden</strong></td></tr>
      <tr><td>Medizinball 4 kg</td><td><strong>7,5 m</strong></td></tr>
      <tr><td>Balancieren</td><td><strong>50 Sekunden</strong></td></tr>
      <tr><td>Kasten-Bumerang</td><td><strong>19 Sekunden</strong></td></tr>
      <tr><td>Dummy ziehen</td><td><strong>60 Sekunden</strong></td></tr>
    </table></div></div>
    <div class="card"><h2>Weitere Dienststellen</h2>
      <p><strong>Frankfurt:</strong> Sporttest und Schwimmabzeichen Silber.</p>
      <p><strong>Mainz:</strong> Schwimmen, Tauchen, Sprint, 12-Minuten-Lauf, Sprung, Klimmziehen, Bankdrücken, Dummy.</p>
      <p><strong>Infraserv Wiesbaden:</strong> Schwimmabzeichen Gold und Sportabzeichen Bronze genannt.</p>
      <p><strong>Infraserv Höchst:</strong> Kein offizieller Ablauf gefunden.</p>
      <p><strong>Airbase Wiesbaden:</strong> 2022 u. a. 3-km-Lauf, Drehleiter und Hindernisparcours.</p>
    </div>
  `;
}

function safety() {
  return `
    <div class="page-head"><div><p class="eyebrow">Wichtig</p><h1>Sicherheit</h1></div></div>
    <div class="card health-note"><strong>Lass dich vor dem Start ärztlich durchchecken.</strong><p>Besonders Herz, Blutdruck und Gelenke prüfen lassen.</p></div>
    <div class="card"><h2>Bei Warnzeichen sofort aufhören</h2><p>Bei Brustschmerz, Schwindel oder ungewöhnlicher Atemnot: sofort pausieren und bei akuter Gefahr den <strong>Notruf 112</strong> wählen.</p></div>
    <div class="card"><h2>Geräte und Ergänzung</h2><p>Maximale Belastung der Klimmzugstange und Bank prüfen. Weight-Watchers-Budget einhalten, ohne zusätzlich zu hungern.</p></div>
    <div class="card health-note">
      <h2>Apple Health und Apple Fitness</h2>
      <p>Eine normale Website kann aus Sicherheitsgründen nicht direkt in Apple Health oder den Trainingsdatensatz der Apple Watch schreiben. Zeichne Kraft-, Lauf- und Schwimmtraining daher weiterhin in der Apple Watch-Fitness-App auf.</p>
      <p><strong>In der nativen iPhone-App:</strong> HealthKit kann nach deiner Zustimmung das letzte Gewicht einlesen oder einen Gewichtseintrag an Apple Health übertragen.</p>
      <div class="action-row">
        <button class="button" id="healthAuthorize">Apple Health verbinden</button>
        <button class="button secondary" id="healthReadWeight">Letztes Gewicht importieren</button>
      </div>
      <div class="action-row"><button class="button secondary" id="healthWriteWeight">Letztes Gewicht an Health senden</button></div>
      <div class="action-row"><button class="button" id="exportData">Daten exportieren</button></div>
      <p><a href="#/datenschutz">Datenschutzhinweise</a></p>
    </div>
  `;
}

function privacyPage() {
  return `
    <div class="page-head"><div><p class="eyebrow">Transparenz</p><h1>Datenschutz</h1></div></div>
    <div class="card">
      <h2>Lokale Trainings- und Messdaten</h2>
      <p>Trainingsprotokolle, Gewicht und Fortschrittsmessungen werden im lokalen Webspeicher des aktuellen Website-Ursprungs abgelegt. Es gibt in dieser App kein Benutzerkonto und keine automatische Gerätesynchronisierung. Safari und die native iPhone-App haben getrennte Speicher. Wer Browserprofil oder Gerät wechseln möchte, kann die Daten in der App exportieren und auf dem anderen Gerät importieren.</p>
      <p>Der Webspeicher ist nicht für Geheimnisse gedacht: JavaScript dieser Website kann auf die gespeicherten Werte zugreifen. Nutze die Speicher- bzw. Website-Dateneinstellungen des jeweiligen Browsers oder entferne die native App, um lokale App-Daten zu löschen. Vorher kann eine Sicherung exportiert werden. In Apple Health gespeicherte Werte müssen separat in Apple Health verwaltet werden.</p>
    </div>
    <div class="card">
      <h2>Apple Health</h2>
      <p>Nur in der nativen iPhone-App wird HealthKit verwendet. Die App fragt ausschließlich nach dem Körpergewicht: Sie kann auf ausdrückliche Auswahl das letzte abrufbare Gewicht lesen und ein Gewicht speichern, wenn du „an Health senden“ auswählst. Die App liest keine Trainings- oder Aktivitätsdaten. HealthKit kann eine verweigerte Leseberechtigung absichtlich nicht von fehlenden Datensätzen unterscheidbar machen; deshalb kann die App nicht bestätigen, ob ein Gewicht existiert oder die Leseberechtigung fehlt. Berechtigungen und dort gespeicherte Werte verwaltest du in iOS.</p>
    </div>
    <div class="card">
      <h2>Screenshot-Auswertung</h2>
      <p>Ein Screenshot wird erst übertragen, wenn du „Screenshot auswerten“ auswählst. Die Datei wird an den relativen Endpunkt <code>api/analyze-screenshot</code> der aktuellen Website-Adresse gesendet. Wie ein dort betriebener Server die Anfrage verarbeitet oder speichert, hängt von diesem Server ab und wird von dieser statischen Website nicht kontrolliert. GitHub Pages stellt diesen API-Endpunkt nicht bereit. Lade daher nur Bilder zu einem Server hoch, dem du vertraust, und keine Zugangsdaten.</p>
    </div>
    <div class="card">
      <h2>Erinnerungen und Sicherungen</h2>
      <p>Erinnerungen und exportierte Sicherungsdateien bleiben auf dem Gerät, bis du sie löschst. Browser-Erinnerungen funktionieren nur, solange die Website aktiv ist; die native iPhone-App plant lokale Mitteilungen. Exportierte JSON-Dateien enthalten deine Trainings- und Messdaten und sollten entsprechend geschützt werden.</p>
      <p>Diese Hinweise beschreiben die technische Verarbeitung in der vorliegenden App-Version. Für eine Veröffentlichung im App Store müssen Anbieter- und Kontaktangaben ergänzt und die Hinweise rechtlich geprüft werden.</p>
    </div>
  `;
}

function analysisPage() {
  return `
    <div class="page-head"><div><p class="eyebrow">KI-Assistent</p><h1>Screenshot-Auswertung</h1></div></div>
    <div class="card">
      <h2>Foto aufnehmen oder Screenshot auswählen</h2>
      <p class="muted">Für Weight Watchers, Apple Health oder deine Trainings-App. Nimm ein neues Foto auf oder wähle ein vorhandenes Bild. Es wird nur übertragen, wenn du die Auswertung startest, und geht an den API-Endpunkt des aktuellen Website-Servers.</p>
      <div class="field">
        <label for="analysisSource">Quelle</label>
        <select id="analysisSource">
          <option value="weightwatchers">Weight Watchers</option>
          <option value="health">Apple Health</option>
          <option value="training">Training-/Apple-Fitness-App</option>
          <option value="unknown">Unbekannt</option>
        </select>
      </div>
      <div class="field" style="margin-top:10px">
        <span class="field-label">Foto oder Screenshot</span>
        <input id="analysisImage" class="visually-hidden" type="file" accept="image/*" tabindex="-1" aria-label="Foto aus Fotos oder Dateien auswählen">
        <input id="analysisCamera" class="visually-hidden" type="file" accept="image/*" capture="environment" tabindex="-1" aria-label="Foto mit der Kamera aufnehmen">
        <div class="action-row">
          <button class="button" type="button" id="capturePhoto">Foto aufnehmen</button>
          <button class="button secondary" type="button" id="selectPhoto">Foto auswählen</button>
        </div>
        <p class="muted">„Foto aufnehmen“ öffnet die Kamera, sofern dein Gerät und Browser das unterstützen. Über „Foto auswählen“ kannst du ein vorhandenes Bild aus Fotos oder Dateien nehmen.</p>
      </div>
      <img id="analysisPreview" alt="Vorschau des ausgewählten Bildes" style="display:none;width:100%;max-height:360px;object-fit:contain;border-radius:12px;margin-top:12px;background:#060910">
      <div class="action-row"><button class="button" id="analyzeScreenshot">Screenshot auswerten</button></div>
      <p id="analysisStatus" class="muted"></p>
      <div id="analysisResult"></div>
    </div>
  `;
}

function remindersPage() {
  const storedReminders = read("reminders", []);
  const reminders = Array.isArray(storedReminders) ? storedReminders.filter(isRecord) : [];
  return `
    <div class="page-head"><div><p class="eyebrow">Benachrichtigungen</p><h1>Erinnerungen</h1></div></div>
    <div class="card">
      <h2>Neue Erinnerung</h2>
      <div class="set-grid">
        <div class="field"><label for="reminderTitle">Titel</label><input id="reminderTitle" maxlength="100" value="Training" placeholder="z. B. Krafttraining"></div>
        <div class="field"><label for="reminderTime">Uhrzeit</label><input id="reminderTime" type="time" value="18:00"></div>
        <div class="field"><label for="reminderDay">Wochentag</label><select id="reminderDay"><option value="*">Jeden Tag</option><option value="1">Montag</option><option value="2">Dienstag</option><option value="3">Mittwoch</option><option value="4">Donnerstag</option><option value="5">Freitag</option><option value="6">Samstag</option><option value="0">Sonntag</option></select></div>
      </div>
      <div class="field" style="margin-top:10px"><label for="reminderMessage">Aufgabe</label><input id="reminderMessage" maxlength="250" value="Training starten und Daten erfassen." placeholder="Was soll ich tun?"></div>
      <div class="action-row">
        <button class="button" id="enableNotifications">Benachrichtigungen erlauben</button>
        <button class="button secondary" id="addReminder">Erinnerung speichern</button>
      </div>
      <p class="muted" style="margin-bottom:0">Browser-Erinnerungen funktionieren nur, solange die Website aktiv ist. Web Push wäre für Home-Screen-Webapps ab iOS 16.4 möglich; diese App hat aber keine Push-Subscription. Dafür wären Nutzerfreigabe und ein Push-Server erforderlich. Die native iPhone-App plant lokale Mitteilungen.</p>
    </div>
    <div class="card">
      <h2>Gespeicherte Erinnerungen</h2>
      <div id="reminderList">
        ${reminders.length ? reminders.map((r,i)=>`
          <div class="check-row" style="justify-content:space-between">
            <label style="display:flex;align-items:center;gap:8px"><input type="checkbox" data-reminder-toggle="${i}" ${r.enabled?"checked":""}><span><strong>${escapeHTML(r.title)}</strong><br><span class="muted">${r.day==="*"?"Täglich":weekdayName(r.day)} · ${escapeHTML(r.time)} · ${escapeHTML(r.message)}</span></span></label>
            <button class="icon-button" style="color:var(--primary);font-size:18px" data-reminder-delete="${i}" aria-label="Erinnerung löschen">×</button>
          </div>
        `).join("") : `<p class="muted">Noch keine Erinnerungen gespeichert.</p>`}
      </div>
    </div>
  `;
}

function dataPage() {
  return `
    <div class="page-head"><div><p class="eyebrow">Datensicherung</p><h1>Daten verwalten</h1></div></div>
    <div class="card">
      <h2>Auf dieses Gerät übertragen</h2>
      <p class="muted">Exportiere deine Daten auf der bisherigen Website und importiere die JSON-Datei hier. Datumswerte werden ergänzt oder überschrieben; erneut importierte Erinnerungen und eigene Fortschrittswerte werden nicht doppelt angelegt.</p>
      <div class="action-row">
        <button class="button" id="exportData">Daten exportieren</button>
      </div>
      <div class="field" style="margin-top:14px">
        <label for="importFile">JSON-Sicherungsdatei</label>
        <input id="importFile" type="file" accept=".json,application/json">
      </div>
      <div class="action-row"><button class="button secondary" id="importData">Sicherung importieren</button></div>
    </div>
    <div class="card">
      <h2>Wo werden Daten gespeichert?</h2>
      <p>Trainings- und Gewichtsdaten bleiben im lokalen Speicher dieses Browsers. GitHub Pages hostet die App, synchronisiert aber keine persönlichen Daten. Exportiere regelmäßig eine Sicherung, wenn du den Browser oder das Gerät wechselst.</p>
    </div>
  `;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;" }[char]));
}
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isISODate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function importError(message) {
  throw new Error(`Sicherungsdatei: ${message}`);
}
function importNumber(value, label, min = 0, max = Number.MAX_SAFE_INTEGER, integer = false) {
  if ((typeof value !== "number" && typeof value !== "string") || value === "") {
    importError(`${label} ist ungültig.`);
  }
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max || (integer && !Number.isInteger(number))) {
    importError(`${label} ist ungültig.`);
  }
  return number;
}
function normalizeImportedData(data) {
  if (!isRecord(data)) importError("Das oberste Element muss ein JSON-Objekt sein.");
  const normalized = {};
  const sourceKeys = [
    "weights", "measurements", "trainingLogs", "trainingA", "trainingB", "trainingC",
    "reminders", "customProgress", "pushupChallenge"
  ];
  const found = sourceKeys.filter(key => Object.prototype.hasOwnProperty.call(data, key));
  if (!found.length) importError("Es wurden keine erkannten Feuerwehr-Fit-Daten gefunden.");

  if (Object.prototype.hasOwnProperty.call(data, "weights")) {
    if (!isRecord(data.weights)) importError("Gewichte müssen als Datumsobjekt vorliegen.");
    normalized.weights = {};
    for (const [date, value] of Object.entries(data.weights)) {
      if (!isISODate(date)) importError("Ein Gewicht enthält ein ungültiges Datum.");
      normalized.weights[date] = importNumber(value, "Ein Gewicht", 40, 300);
    }
  }
  if (Object.prototype.hasOwnProperty.call(data, "measurements")) {
    if (!isRecord(data.measurements)) importError("Messungen müssen als Datumsobjekt vorliegen.");
    normalized.measurements = {};
    const metricRules = { waist: [0, Number.MAX_SAFE_INTEGER, false], pushups: [0, 100000, true], hang: [0], walk: [0] };
    for (const [date, values] of Object.entries(data.measurements)) {
      if (!isISODate(date) || !isRecord(values)) importError("Eine Messung enthält ungültige Daten.");
      const cleanValues = {};
      for (const [key, value] of Object.entries(values)) {
        if (!Object.prototype.hasOwnProperty.call(metricRules, key)) continue;
        const [min, max, integer] = metricRules[key];
        cleanValues[key] = importNumber(value, `Messwert ${key}`, min, max, integer);
      }
      normalized.measurements[date] = cleanValues;
    }
  }
  if (Object.prototype.hasOwnProperty.call(data, "trainingLogs")) {
    if (!isRecord(data.trainingLogs)) importError("Die Trainingshistorie muss als Datumsobjekt vorliegen.");
    normalized.trainingLogs = {};
    for (const [date, entry] of Object.entries(data.trainingLogs)) {
      if (!isISODate(date) || !isRecord(entry) || !["A", "B", "C"].includes(entry.letter)) {
        importError("Ein Trainingseintrag ist ungültig.");
      }
      normalized.trainingLogs[date] = {
        letter: entry.letter,
        ...(typeof entry.savedAt === "string" ? { savedAt: entry.savedAt.slice(0, 40) } : {})
      };
    }
  }
  for (const key of ["trainingA", "trainingB", "trainingC"]) {
    if (!Object.prototype.hasOwnProperty.call(data, key)) continue;
    if (!isRecord(data[key])) importError(`${key} muss als Objekt vorliegen.`);
    normalized[key] = {};
    for (const [exercise, values] of Object.entries(data[key])) {
      if (!/^(?:[0-5]|cali-[0-1])$/.test(exercise) || !isRecord(values)) {
        importError(`Ein Trainingswert in ${key} ist ungültig.`);
      }
      const cleanValues = {};
      for (const [field, value] of Object.entries(values)) {
        if (!/^(?:reps[1-3]|weight[1-3]|set[1-3])$/.test(field)) continue;
        if (typeof value !== "string" && typeof value !== "number") importError(`Ein Trainingswert in ${key} ist ungültig.`);
        const text = String(value);
        if (text.length > 80) importError(`Ein Trainingswert in ${key} ist zu lang.`);
        cleanValues[field] = text;
      }
      normalized[key][exercise] = cleanValues;
    }
  }
  if (Object.prototype.hasOwnProperty.call(data, "reminders")) {
    if (!Array.isArray(data.reminders)) importError("Erinnerungen müssen eine Liste sein.");
    normalized.reminders = data.reminders.map(reminder => {
      if (!isRecord(reminder) ||
        typeof reminder.title !== "string" || !reminder.title.trim() || reminder.title.length > 100 ||
        typeof reminder.message !== "string" || reminder.message.length > 250 ||
        typeof reminder.time !== "string" || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(reminder.time) ||
        !["*", "0", "1", "2", "3", "4", "5", "6"].includes(String(reminder.day)) ||
        typeof reminder.enabled !== "boolean") {
        importError("Eine Erinnerung ist ungültig.");
      }
      return {
        title: reminder.title.trim(),
        message: reminder.message,
        time: reminder.time,
        day: String(reminder.day),
        enabled: reminder.enabled
      };
    });
    if (normalized.reminders.filter(reminder => reminder.enabled).length > 60) {
      importError("Es können höchstens 60 aktive Erinnerungen importiert werden.");
    }
  }
  if (Object.prototype.hasOwnProperty.call(data, "customProgress")) {
    if (!Array.isArray(data.customProgress)) importError("Eigene Fortschrittswerte müssen eine Liste sein.");
    normalized.customProgress = data.customProgress.map(entry => {
      if (!isRecord(entry) || typeof entry.id !== "string" || !entry.id || entry.id.length > 100 ||
        !isISODate(entry.date) || typeof entry.name !== "string" || !entry.name.trim() || entry.name.length > 60 ||
        typeof entry.value !== "string" || !entry.value.trim() || entry.value.length > 40 ||
        typeof entry.unit !== "string" || entry.unit.length > 20 ||
        typeof entry.note !== "string" || entry.note.length > 160) {
        importError("Ein eigener Fortschrittswert ist ungültig.");
      }
      return { id: entry.id, date: entry.date, name: entry.name.trim(), value: entry.value.trim(), unit: entry.unit, note: entry.note };
    });
  }
  if (Object.prototype.hasOwnProperty.call(data, "pushupChallenge")) {
    if (!isRecord(data.pushupChallenge)) importError("Die Liegestütz-Challenge muss als Datumsobjekt vorliegen.");
    normalized.pushupChallenge = {};
    for (const [date, reps] of Object.entries(data.pushupChallenge)) {
      if (!challengeDayForDate(date)) importError("Ein Challenge-Eintrag enthält ein ungültiges Datum.");
      normalized.pushupChallenge[date] = importNumber(reps, "Eine Wiederholungszahl", 0, 1000, true);
    }
  }
  return normalized;
}
function mergeImportedData(imported) {
  const mapping = {
    weights: "weights",
    measurements: "measurements",
    trainingLogs: "trainingLogs",
    trainingA: "training-A",
    trainingB: "training-B",
    trainingC: "training-C",
    reminders: "reminders",
    customProgress: "customProgress",
    pushupChallenge: "pushupChallenge"
  };
  const updates = {};
  for (const [sourceKey, targetKey] of Object.entries(mapping)) {
    if (!Object.prototype.hasOwnProperty.call(imported, sourceKey)) continue;
    const incoming = imported[sourceKey];
    if (Array.isArray(incoming)) {
      const stored = read(targetKey, []);
      const existing = Array.isArray(stored) ? stored.filter(isRecord) : [];
      const keyFor = sourceKey === "reminders"
        ? entry => JSON.stringify([entry.title, entry.time, entry.day, entry.message])
        : entry => entry.id;
      const merged = new Map(existing.map(entry => [keyFor(entry), entry]));
      for (const entry of incoming) merged.set(keyFor(entry), entry);
      updates[targetKey] = [...merged.values()];
      if (sourceKey === "reminders" && updates[targetKey].filter(entry => entry.enabled).length > 60) {
        importError("Es können höchstens 60 aktive Erinnerungen gespeichert werden.");
      }
    } else {
      const stored = read(targetKey, {});
      updates[targetKey] = { ...(isRecord(stored) ? stored : {}), ...incoming };
    }
  }
  return updates;
}
function weekdayName(day) {
  return ["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"][Number(day)] || "Unbekannt";
}

function getAnalysisEndpoint() {
  return new URL("./api/analyze-screenshot", document.baseURI).toString();
}

function postNativeMessage(message) {
  const bridge = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.nativeBridge;
  if (!bridge) return false;
  bridge.postMessage(message);
  return true;
}

function syncNativeReminders(reminders = read("reminders",[])) {
  postNativeMessage({type:"notifications.schedule",reminders:Array.isArray(reminders) ? reminders : []});
}

window.addEventListener("feuerwehr-native-result", event => {
  const result = event.detail || {};
  if (result.error) {
    toast(result.error);
    return;
  }
  if (result.type === "health.latestWeight" && Number.isFinite(Number(result.weightKg))) {
    const weights = read("weights",{});
    weights[result.date || todayISO()] = Number(result.weightKg);
    save("weights",weights);
    toast(`Apple-Health-Gewicht ${result.weightKg} kg übernommen`);
    router();
  } else if (result.type === "health.saveWeight") {
    toast("Gewicht an Apple Health übertragen");
  } else if (result.type === "health.authorization") {
    toast("Apple-Health-Zugriff wurde angefragt");
  } else if (result.type === "notifications.permission") {
    if (result.granted) {
      toast("iPhone-Mitteilungen erlaubt");
      syncNativeReminders();
    } else {
      toast("iPhone-Mitteilungen wurden nicht erlaubt");
    }
  } else if (result.type === "notifications.scheduled") {
    toast("iPhone-Erinnerungen aktualisiert");
  }
});

function bindPageEvents() {
  document.querySelectorAll(".weight-input").forEach(input => input.addEventListener("input", () => {}));
  const showCustomProgress = document.querySelector("#showCustomProgress");
  if (showCustomProgress) showCustomProgress.addEventListener("click", () => {
    document.querySelector("#customProgressSection").scrollIntoView({behavior:"smooth",block:"start"});
    document.querySelector("#customProgressName").focus({preventScroll:true});
  });
  const addWeight = document.querySelector("#addWeightMeasurement");
  if (addWeight) addWeight.addEventListener("click", () => {
    const dateInput = document.querySelector("#newWeightDate");
    const weightInput = document.querySelector("#newWeightValue");
    const date = dateInput.value;
    const weight = Number(weightInput.value);
    if (!date) {
      toast("Bitte ein Datum wählen.");
      return;
    }
    if (!Number.isFinite(weight) || weight < 40 || weight > 300) {
      toast("Bitte ein gültiges Gewicht eingeben.");
      return;
    }
    const weights = read("weights", {});
    weights[date] = weight;
    save("weights", weights);
    weightInput.value = "";
    toast("Gewichtsmessung hinzugefügt");
    router();
  });
  const saveChallenge = document.querySelector("#saveChallenge");
  if (saveChallenge) saveChallenge.addEventListener("click", () => {
    const date = todayISO();
    const target = challengeDayForDate(date);
    const input = document.querySelector("#challengeReps");
    const text = input.value.trim();
    const reps = Number(text);
    if (!target) {
      toast("Die Liegestütz-Challenge ist auf 2027 begrenzt.");
      return;
    }
    if (!/^\d+$/.test(text) || !Number.isInteger(reps) || reps < 0 || reps > 1000) {
      toast("Bitte 0 bis 1.000 ganze Wiederholungen eingeben.");
      return;
    }
    const stored = read("pushupChallenge", {});
    const entries = isRecord(stored) ? stored : {};
    entries[date] = reps;
    save("pushupChallenge", entries);
    toast(reps >= target ? "Challenge-Tag geschafft und gespeichert." : "Teilfortschritt gespeichert.");
    router();
  });
  const analysisImage = document.querySelector("#analysisImage");
  const analysisCamera = document.querySelector("#analysisCamera");
  let selectedAnalysisFile = null;
  const preview = document.querySelector("#analysisPreview");
  const showSelectedImage = file => {
    if (!file || !preview) return;
    if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
    if (!file.type.startsWith("image/")) {
      selectedAnalysisFile = null;
      toast("Bitte eine Bilddatei auswählen.");
      preview.removeAttribute("src");
      preview.style.display = "none";
      delete preview.dataset.objectUrl;
      analysisImage.value = "";
      analysisCamera.value = "";
      return;
    }
    selectedAnalysisFile = file;
    preview.dataset.objectUrl = URL.createObjectURL(file);
    preview.src = preview.dataset.objectUrl;
    preview.style.display = "block";
    analysisImage.value = "";
    analysisCamera.value = "";
  };
  if (analysisImage) analysisImage.addEventListener("change", () => showSelectedImage(analysisImage.files[0]));
  if (analysisCamera) analysisCamera.addEventListener("change", () => showSelectedImage(analysisCamera.files[0]));
  const capturePhoto = document.querySelector("#capturePhoto");
  if (capturePhoto && analysisCamera) capturePhoto.addEventListener("click", () => analysisCamera.click());
  const selectPhoto = document.querySelector("#selectPhoto");
  if (selectPhoto && analysisImage) selectPhoto.addEventListener("click", () => analysisImage.click());
  const analyzeButton = document.querySelector("#analyzeScreenshot");
  if (analyzeButton) {
    analyzeButton.addEventListener("click", async () => {
      const file = selectedAnalysisFile;
      const status = document.querySelector("#analysisStatus");
      const result = document.querySelector("#analysisResult");
      if (!file) {
        status.textContent = "Bitte zuerst einen Screenshot auswählen.";
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        status.textContent = "Das Bild ist größer als 8 MB.";
        return;
      }
      analyzeButton.disabled = true;
      status.textContent = "Screenshot wird ausgewertet …";
      result.innerHTML = "";
      try {
        const base64 = await new Promise((resolve,reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(",")[1]);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const source = document.querySelector("#analysisSource").value;
        const response = await fetch(getAnalysisEndpoint(), {
          method:"POST",
          headers:{ "Content-Type":"application/json" },
          body: JSON.stringify({ source, image:base64, mime:file.type || "image/jpeg" })
        });
        let payload;
        const rawResponse = await response.text();
        try {
          payload = JSON.parse(rawResponse);
        } catch {
          payload = { error: location.hostname.endsWith("github.io")
            ? "GitHub Pages hostet nur die Website. Für KI-Auswertung ist ein separat bereitgestelltes Backend erforderlich."
            : "Der Server lieferte eine ungültige Antwort." };
        }
        if (!response.ok) throw new Error(payload.error || "Auswertung fehlgeschlagen.");
        status.textContent = "Auswertung abgeschlossen.";
        const data = payload.data || {};
        result.innerHTML = `
          <div class="card" style="margin-top:12px">
            <h3>Ergebnis</h3>
            ${data.summary ? `<p>${escapeHTML(data.summary)}</p>` : ""}
            ${data.date ? `<p><strong>Datum:</strong> ${escapeHTML(data.date)}</p>` : ""}
            ${data.weightKg != null ? `<p><strong>Gewicht:</strong> ${escapeHTML(data.weightKg)} kg</p>` : ""}
            ${data.activities ? `<p><strong>Aktivitäten:</strong><br>${escapeHTML(data.activities)}</p>` : ""}
            ${data.steps != null ? `<p><strong>Schritte:</strong> ${escapeHTML(data.steps)}</p>` : ""}
            ${data.calories != null ? `<p><strong>Kalorien:</strong> ${escapeHTML(data.calories)} kcal</p>` : ""}
            ${data.training ? `<p><strong>Training:</strong> ${escapeHTML(data.training)}</p>` : ""}
            ${data.confidence != null ? `<p class="muted">Konfidenz: ${escapeHTML(data.confidence)}%</p>` : ""}
            ${data.weightKg != null ? `<div class="action-row"><button class="button" id="applyAnalyzedWeight" data-weight="${escapeHTML(data.weightKg)}" data-date="${escapeHTML(data.date || todayISO())}">Gewicht übernehmen</button></div>` : ""}
          </div>`;
        const apply = document.querySelector("#applyAnalyzedWeight");
        if (apply) apply.addEventListener("click", () => {
          const dateValue = apply.dataset.date;
          let iso = dateValue;
          const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(dateValue);
          if (match) iso = `${match[3]}-${match[2].padStart(2,"0")}-${match[1].padStart(2,"0")}`;
          if (!isISODate(iso)) {
            toast("Das erkannte Datum ist ungültig.");
            return;
          }
          const weight = Number(apply.dataset.weight);
          if (!Number.isFinite(weight) || weight < 40 || weight > 300) {
            toast("Das erkannte Gewicht liegt außerhalb von 40 bis 300 kg.");
            return;
          }
          const weights = read("weights",{});
          weights[iso] = weight;
          save("weights",weights);
          toast("Gewicht übernommen");
        });
      } catch (error) {
        status.textContent = error.message;
      } finally {
        analyzeButton.disabled = false;
      }
    });
  }

  const enableNotifications = document.querySelector("#enableNotifications");
  if (enableNotifications) enableNotifications.addEventListener("click", async () => {
    if (postNativeMessage({type:"notifications.requestPermission"})) {
      toast("iPhone-Mitteilungen werden eingerichtet.");
      return;
    }
    if (!("Notification" in window)) {
      toast("Benachrichtigungen werden von diesem Browser nicht unterstützt.");
      return;
    }
    const permission = await Notification.requestPermission();
    toast(permission === "granted" ? "Benachrichtigungen aktiviert" : "Benachrichtigungen nicht erlaubt");
  });
  const addReminder = document.querySelector("#addReminder");
  if (addReminder) addReminder.addEventListener("click", () => {
    const reminder = {
      title: document.querySelector("#reminderTitle").value.trim() || "Erinnerung",
      time: document.querySelector("#reminderTime").value,
      day: document.querySelector("#reminderDay").value,
      message: document.querySelector("#reminderMessage").value.trim() || "Aufgabe ausführen",
      enabled:true
    };
    if (!reminder.time) { toast("Bitte eine Uhrzeit wählen."); return; }
    const storedReminders = read("reminders",[]);
    const reminders = Array.isArray(storedReminders) ? storedReminders.filter(isRecord) : [];
    if (reminders.filter(existing => existing.enabled).length >= 60) {
      toast("Es können höchstens 60 aktive Erinnerungen gespeichert werden.");
      return;
    }
    if (reminders.some(existing => isRecord(existing) &&
      existing.title === reminder.title &&
      existing.time === reminder.time &&
      existing.day === reminder.day &&
      existing.message === reminder.message)) {
      toast("Diese Erinnerung ist bereits gespeichert.");
      return;
    }
    reminders.push(reminder);
    save("reminders",reminders);
    syncNativeReminders(reminders);
    location.reload();
  });
  document.querySelectorAll("[data-reminder-toggle]").forEach(input => input.addEventListener("change", () => {
    const storedReminders = read("reminders",[]);
    const reminders = Array.isArray(storedReminders) ? storedReminders.filter(isRecord) : [];
    const index = Number(input.dataset.reminderToggle);
    if (input.checked && !reminders[index]?.enabled &&
      reminders.filter(reminder => reminder.enabled).length >= 60) {
      input.checked = false;
      toast("Es können höchstens 60 aktive Erinnerungen gespeichert werden.");
      return;
    }
    if (!reminders[index]) return;
    reminders[index].enabled = input.checked;
    save("reminders",reminders);
    syncNativeReminders(reminders);
  }));
  document.querySelectorAll("[data-reminder-delete]").forEach(button => button.addEventListener("click", () => {
    const storedReminders = read("reminders",[]);
    const reminders = Array.isArray(storedReminders) ? storedReminders.filter(isRecord) : [];
    reminders.splice(Number(button.dataset.reminderDelete),1);
    save("reminders",reminders);
    syncNativeReminders(reminders);
    location.reload();
  }));
  const healthAuthorize = document.querySelector("#healthAuthorize");
  if (healthAuthorize) healthAuthorize.addEventListener("click", () => {
    if (!postNativeMessage({type:"health.authorize"})) toast("HealthKit ist nur in der nativen iPhone-App verfügbar.");
  });
  const healthReadWeight = document.querySelector("#healthReadWeight");
  if (healthReadWeight) healthReadWeight.addEventListener("click", () => {
    if (!postNativeMessage({type:"health.latestWeight"})) toast("Apple-Health-Import ist nur in der nativen iPhone-App verfügbar.");
  });
  const healthWriteWeight = document.querySelector("#healthWriteWeight");
  if (healthWriteWeight) healthWriteWeight.addEventListener("click", () => {
    const weights = read("weights",{});
    const latest = Object.entries(weights)
      .filter(([date,value]) => isISODate(date) &&
        (typeof value === "number" || (typeof value === "string" && value.trim() !== "")) &&
        Number.isFinite(Number(value)) && Number(value) >= 40 && Number(value) <= 300)
      .sort(([dateA],[dateB]) => dateB.localeCompare(dateA))[0];
    if (!latest) { toast("Noch kein Gewicht gespeichert."); return; }
    if (!postNativeMessage({type:"health.saveWeight",date:latest[0],weightKg:Number(latest[1])})) {
      toast("Apple-Health-Export ist nur in der nativen iPhone-App verfügbar.");
    }
  });
  const saveWeights = document.querySelector("#saveWeights");
  if (saveWeights) saveWeights.addEventListener("click", () => {
    const weights = read("weights", {});
    for (const input of document.querySelectorAll(".weight-input")) {
      if (!input.value) continue;
      const value = Number(input.value);
      if (!isISODate(input.dataset.date) || !Number.isFinite(value) || value < 40 || value > 300) {
        toast("Bitte nur gültige Gewichte zwischen 40 und 300 kg speichern.");
        return;
      }
      weights[input.dataset.date] = value;
    }
    save("weights", weights); toast("Gewicht gespeichert");
  });
  const saveTraining = document.querySelector("#saveTraining");
  if (saveTraining) saveTraining.addEventListener("click", () => {
    const letter = location.hash.replace("#/tag-","").toUpperCase();
    if (!["A", "B", "C"].includes(letter)) {
      toast("Der Trainingstag ist ungültig.");
      return;
    }
    const key = `training-${letter}`;
    const current = read(key, {});
    for (const input of document.querySelectorAll("[data-ex]")) {
      if (!input.value) continue;
      const value = Number(input.value);
      const isRepetitions = input.dataset.field.startsWith("reps");
      if (!Number.isFinite(value) || value < 0 ||
        (isRepetitions && (!Number.isInteger(value) || value > 100)) ||
        (!isRepetitions && Math.abs(value * 2 - Math.round(value * 2)) > 1e-8)) {
        toast("Bitte gültige Wiederholungen und Gewichte eingeben.");
        return;
      }
    }
    if ([...document.querySelectorAll("[data-cali]")].some(input => input.value.length > 80)) {
      toast("Ein Calisthenics-Wert ist zu lang.");
      return;
    }
    document.querySelectorAll("[data-ex]").forEach(input => {
      const ex = input.dataset.ex;
      current[ex] = current[ex] || {};
      current[ex][input.dataset.field] = input.value;
    });
    document.querySelectorAll("[data-cali]").forEach(input => {
      const ex = "cali-" + input.dataset.cali;
      current[ex] = current[ex] || {};
      current[ex][input.dataset.field] = input.value;
    });
    save(key,current);
    const logs = read("trainingLogs", {});
    const date = todayISO();
    logs[date] = { letter, savedAt:new Date().toISOString() };
    save("trainingLogs",logs); toast(`Tag ${letter} gespeichert`);
  });
  const printButton = document.querySelector("#savePdf");
  if (printButton) printButton.addEventListener("click", () => window.print());
  const addProgressEntry = document.querySelector("#addProgressEntry");
  if (addProgressEntry) addProgressEntry.addEventListener("click", () => {
    const date = document.querySelector("#progressDate").value;
    const weightRaw = document.querySelector("#progressWeight").value;
    const customName = document.querySelector("#customProgressName").value.trim();
    const customValue = document.querySelector("#customProgressValue").value.trim();
    const customUnit = document.querySelector("#customProgressUnit").value.trim();
    const customNote = document.querySelector("#customProgressNote").value.trim();
    const metricFields = {
      waist:["progressWaist","Bauchumfang"],
      pushups:["progressPushups","Liegestütze"],
      hang:["progressHang","Hängezeit"],
      walk:["progressWalk","2-km-Zeit"]
    };
    if (!date) {
      toast("Bitte ein Datum auswählen.");
      return;
    }

    const measurementValues = {};
    for (const [key,[id,label]] of Object.entries(metricFields)) {
      const raw = document.querySelector(`#${id}`).value;
      if (raw === "") continue;
      const value = Number(raw);
      if (!Number.isFinite(value) || value < 0) {
        toast(`${label}: bitte einen gültigen Wert eingeben.`);
        return;
      }
      measurementValues[key] = value;
    }
    if ((customName && !customValue) || (!customName && customValue)) {
      toast("Für einen eigenen Wert bitte Messwert und Ergebnis ausfüllen.");
      return;
    }
    const hasCustomEntry = Boolean(customName && customValue);
    if (weightRaw === "" && Object.keys(measurementValues).length === 0 && !hasCustomEntry) {
      toast("Bitte mindestens einen Fortschrittswert eintragen.");
      return;
    }

    if (weightRaw !== "") {
      const weight = Number(weightRaw);
      if (!Number.isFinite(weight) || weight < 40 || weight > 300) {
        toast("Bitte ein gültiges Gewicht zwischen 40 und 300 kg eingeben.");
        return;
      }
      const weights = read("weights",{});
      weights[date] = weight;
      save("weights",weights);
    }

    const measurements = read("measurements",{});
    measurements[date] = {...(measurements[date] || {}),...measurementValues};
    save("measurements",measurements);
    if (hasCustomEntry) {
      const storedEntries = read("customProgress",[]);
      const entries = Array.isArray(storedEntries) ? storedEntries.filter(isRecord) : [];
      entries.push({
        id:`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`,
        date,
        name:customName,
        value:customValue,
        unit:customUnit,
        note:customNote
      });
      save("customProgress",entries);
    }
    toast("Fortschrittsmessung gespeichert");
    router();
  });
  document.querySelectorAll("[data-custom-progress-delete]").forEach(button => button.addEventListener("click", () => {
    const id = button.dataset.customProgressDelete;
    const storedEntries = read("customProgress",[]);
    const entries = Array.isArray(storedEntries) ? storedEntries : [];
    save("customProgress",entries.filter(entry => !isRecord(entry) || entry.id !== id));
    toast("Fortschrittswert gelöscht");
    router();
  }));
  const exportData = document.querySelector("#exportData");
  if (exportData) exportData.addEventListener("click", () => {
    const data = {
      weights: read("weights",{}),
      measurements: read("measurements",{}),
      trainingLogs: read("trainingLogs",{}),
      trainingA: read("training-A",{}),
      trainingB: read("training-B",{}),
      trainingC: read("training-C",{}),
      reminders: read("reminders",[]),
      customProgress: read("customProgress",[]),
      pushupChallenge: read("pushupChallenge",{})
    };
    const blob = new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href=url; a.download="feuerwehr-fit-export.json"; a.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  });
  const importData = document.querySelector("#importData");
  if (importData) importData.addEventListener("click", async () => {
    const file = document.querySelector("#importFile").files[0];
    if (!file) { toast("Bitte eine Sicherungsdatei wählen."); return; }
    if (file.size > 10 * 1024 * 1024) { toast("Die Sicherungsdatei ist größer als 10 MB."); return; }
    try {
      const imported = normalizeImportedData(JSON.parse(await file.text()));
      const updates = mergeImportedData(imported);
      if (!window.confirm("Importierte Werte ergänzen vorhandene Einträge und können gleich datierte Einträge überschreiben. Fortfahren?")) return;
      const snapshots = Object.keys(updates).map(key => [key, localStorage.getItem(key)]);
      const written = [];
      try {
        for (const [key, value] of Object.entries(updates)) {
          save(key, value);
          written.push(key);
        }
      } catch (error) {
        let rollbackFailed = false;
        for (const [key, value] of snapshots) {
          if (!written.includes(key)) continue;
          try {
            if (value === null) localStorage.removeItem(key);
            else localStorage.setItem(key, value);
          } catch {
            rollbackFailed = true;
          }
        }
        throw new Error(rollbackFailed
          ? "Import fehlgeschlagen; die Daten konnten nicht vollständig zurückgesetzt werden."
          : `Import fehlgeschlagen: ${error.message}`);
      }
      toast("Daten importiert");
      router();
    } catch (error) {
      toast(error.message || "Import fehlgeschlagen.");
    }
  });
}

function router() {
  closeMenu();
  const analysisPreview = app.querySelector("#analysisPreview");
  if (analysisPreview?.dataset.objectUrl) URL.revokeObjectURL(analysisPreview.dataset.objectUrl);
  const route = location.hash || "#/";
  document.querySelectorAll(".nav-link").forEach(a => a.classList.toggle("active", a.getAttribute("href") === route || (route === "#/" && a.getAttribute("href")==="#")));
  let html;
  if (route === "#/" || route === "#") html = home();
  else if (route === "#/tag-a") html = trainingPage("A");
  else if (route === "#/tag-b") html = trainingPage("B");
  else if (route === "#/tag-c") html = trainingPage("C");
  else if (route === "#/ausdauer") html = endurance();
  else if (route === "#/liegestuetz-challenge") html = pushupChallengePage();
  else if (route === "#/gewicht") html = weightPage();
  else if (route === "#/fortschritt") html = progressPage();
  else if (route === "#/analyse") html = analysisPage();
  else if (route === "#/erinnerungen") html = remindersPage();
  else if (route === "#/daten") html = dataPage();
  else if (route === "#/test") html = testPage();
  else if (route === "#/sicherheit") html = safety();
  else if (route === "#/datenschutz") html = privacyPage();
  else html = home();
  app.innerHTML = html;
  bindPageEvents();
  app.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:"instant"});
}
window.addEventListener("hashchange",router);
document.querySelector("#todayButton").addEventListener("click",()=>{
  const d = getNextTraining();
  const cat = categoryForDate(d);
  location.hash = cat ? `#/tag-${cat.toLowerCase()}` : "#/ausdauer";
});
router();

function checkReminders() {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;
  const key = `reminder-fired-${todayISO()}-${hhmm}`;
  if (sessionStorage.getItem(key)) return;
  const storedReminders = read("reminders",[]);
  const reminders = Array.isArray(storedReminders) ? storedReminders : [];
  for (const reminder of reminders) {
    if (!reminder.enabled || reminder.time !== hhmm) continue;
    if (reminder.day !== "*" && Number(reminder.day) !== now.getDay()) continue;
    new Notification(reminder.title, { body: reminder.message, tag:key });
  }
  sessionStorage.setItem(key,"1");
}
checkReminders();
setInterval(checkReminders,30000);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js")
    .then(registration => registration.update())
    .catch(error => console.error("Service-Worker konnte nicht aktualisiert werden:", error));
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (window.__feuerwehrFitReloaded) return;
    window.__feuerwehrFitReloaded = true;
    window.location.reload();
  });
}
