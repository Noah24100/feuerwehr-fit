const START = new Date("2027-01-01T00:00:00");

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
function closeMenu() {
  sidebar.classList.remove("open");
  overlay.classList.remove("open");
}
document.querySelector("#menuButton").addEventListener("click", () => {
  sidebar.classList.add("open"); overlay.classList.add("open");
});
overlay.addEventListener("click", closeMenu);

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

function home() {
  const weights = read("weights", {});
  const weightEntries = Object.values(weights).filter(v => v).map(Number);
  const startWeight = weightEntries.length ? weightEntries[0] : null;
  const latestWeight = weightEntries.length ? weightEntries.at(-1) : null;
  const logs = read("trainingLogs", {});
  const logCount = Object.keys(logs).length;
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
        <h2>Zielverlauf</h2>
        <div class="stats grid" style="grid-template-columns:repeat(3,1fr)">
          <div class="stat"><strong>${latestWeight ? latestWeight+" kg" : "–"}</strong><span>Aktuell</span></div>
          <div class="stat"><strong>${startWeight && latestWeight ? (startWeight-latestWeight).toFixed(1)+" kg" : "–"}</strong><span>Verlust</span></div>
          <div class="stat"><strong>${logCount}</strong><span>Einheiten</span></div>
        </div>
        <div style="margin-top:14px" class="progress"><span style="width:${Math.min(100,Math.max(4,logCount*4))}%"></span></div>
        <p class="muted" style="margin:10px 0 0">Realistisches Etappenziel: 100–104 kg nach 8 Wochen.</p>
      </section>
    </div>
    <h2 style="margin-top:20px">Trainingsbereiche</h2>
    <div class="grid category-grid">
      ${categoryCard("a","A","Beine + Brust","Kniebeuge, Step-ups, Bankdrücken")}
      ${categoryCard("b","B","Rücken + Schultern","Rudern, Schulterdrücken, Langhang")}
      ${categoryCard("c","C","Gesäß + Arme","Kreuzheben, Hip Thrust, Curls")}
      ${cardLink("ausdauer","♢","Ausdauer + Wasser","Laufen, Rudern, Schwimmen")}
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
              ${[1,2,3].map(n=>`<div class="field"><label>Satz ${n} · Wiederholungen</label><input type="number" inputmode="numeric" min="0" max="100" data-ex="${exKey}" data-field="reps${n}" value="${exSaved["reps"+n]||""}" placeholder="8–12"></div>`).join("")}
            </div>
            <div class="set-grid" style="margin-top:8px">
              ${[1,2,3].map(n=>`<div class="field"><label>Satz ${n} · Gewicht kg</label><input type="number" inputmode="decimal" min="0" step="0.5" data-ex="${exKey}" data-field="weight${n}" value="${exSaved["weight"+n]||""}" placeholder="kg"></div>`).join("")}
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
              ${[1,2,3].map(n=>`<div class="field"><label>Satz ${n} · Wiederholungen / Zeit</label><input type="text" inputmode="decimal" data-cali="${i}" data-field="set${n}" value="${(saved["cali-"+i]||{})["set"+n]||""}" placeholder="${ex[2]}"></div>`).join("")}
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
      <h2>Zügige Ausdauer nach dem Kraftteil</h2>
      <table class="week-table"><tr><th>Woche</th><th>Training</th></tr>
        <tr><td>1–3</td><td>Zügig gehen mit Steigung, Rudern oder Stepper</td></tr>
        <tr><td>4–6</td><td>1 Minute joggen, 2 Minuten gehen</td></tr>
        <tr><td>7–8</td><td>3 Minuten joggen, 2 Minuten gehen</td></tr>
      </table>
      <p class="muted">Nur joggen, wenn die Gelenke schmerzfrei sind.</p>
    </div>
    <div class="card">
      <h2>Sonntag im Wasser · 30–45 Minuten</h2>
      <table class="week-table"><tr><th>Woche</th><th>Schwimmen</th></tr>
        <tr><td>1–3</td><td>Lockere Bahnen mit Pausen, Brust und Kraul</td></tr>
        <tr><td>4–6</td><td>4 × 50 m, dazwischen kurze Pause</td></tr>
        <tr><td>7–8</td><td>200 m am Stück versuchen</td></tr>
      </table>
      <p><strong>Sicherheit:</strong> Tauchen nur unter Aufsicht und nie allein.</p>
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
        <div class="field"><label>Datum</label><input id="newWeightDate" type="date" value="${todayISO()}"></div>
        <div class="field"><label>Gewicht (kg)</label><input id="newWeightValue" type="number" inputmode="decimal" min="40" max="300" step="0.1" placeholder="z. B. 104.5"></div>
      </div>
      <div class="action-row"><button class="button" id="addWeightMeasurement">Gewicht hinzufügen</button></div>
    </div>
    <div class="card">
      <h2>Sonntag wiegen</h2>
      <p class="muted">Nach dem Toilettengang, vor Frühstück und Schwimmen. Schwankungen sind normal — entscheidend ist der Trend.</p>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Datum</th><th>Gewicht (kg)</th></tr></thead>
        <tbody>${weightDates.map(([iso,label])=>`
          <tr><td>${label}</td><td><input class="weight-input" type="number" inputmode="decimal" min="40" max="300" step="0.1" data-date="${iso}" value="${weights[iso]||""}" placeholder="kg"></td></tr>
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
  const customProgress = read("customProgress", []).slice().sort((a,b) => b.date.localeCompare(a.date));
  const doneDates = Object.keys(logs).sort();
  const measurementDates = [...new Set([...measurementKeys,...Object.keys(measurements),...Object.keys(weights)])]
    .filter(date => {
      const values = measurements[date] || {};
      return (weights[date] !== undefined && weights[date] !== "") ||
        Object.values(values).some(value => value !== undefined && value !== null && value !== "");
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
          const values = measurements[date] || {};
          return `<tr>
            <td>${deDate(date)}</td>
            <td>${displayMetric(weights[date]," kg")}</td>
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
    .filter(([,value]) => value !== null && value !== undefined && value !== "")
    .sort(([dateA],[dateB]) => dateA.localeCompare(dateB))
    .map(([iso,value]) => [new Date(iso+"T00:00:00").toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"}),Number(value)]);
  if (!entries.length) return `<p class="muted">Noch keine Gewichte eingetragen.</p>`;
  const values = entries.map(([,v])=>Number(v));
  const min = Math.min(...values)-1, max = Math.max(...values)+1;
  return `<div style="display:flex;align-items:end;gap:6px;height:160px;border-bottom:1px solid var(--line);padding:10px 4px 0">
    ${entries.map(([label,value])=>`<div style="flex:1;height:${Math.max(8,(value-min)/(max-min)*130)}px;background:#ef4444;border-radius:6px 6px 0 0;position:relative" title="${label}: ${value} kg"><span style="position:absolute;top:-22px;left:50%;transform:translateX(-50%);font-size:11px;white-space:nowrap">${value}</span></div>`).join("")}
  </div><div style="display:flex;gap:6px;padding-top:6px">${entries.map(([label])=>`<span style="flex:1;text-align:center;font-size:9px">${label.split(" ")[0]}</span>`).join("")}</div>`;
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
    </div>
  `;
}

function analysisPage() {
  return `
    <div class="page-head"><div><p class="eyebrow">KI-Assistent</p><h1>Screenshot-Auswertung</h1></div></div>
    <div class="card">
      <h2>App-Screenshot hochladen</h2>
      <p class="muted">Für Weight Watchers, Apple Health oder deine Trainings-App. Das Bild wird nur zur Auswertung an den von dir konfigurierten KI-Server übertragen.</p>
      <div class="field">
        <label>Quelle</label>
        <select id="analysisSource">
          <option value="weightwatchers">Weight Watchers</option>
          <option value="health">Apple Health</option>
          <option value="training">Training-/Apple-Fitness-App</option>
          <option value="unknown">Unbekannt</option>
        </select>
      </div>
      <div class="field" style="margin-top:10px">
        <label>Screenshot</label>
        <input id="analysisImage" type="file" accept="image/*" capture="environment">
      </div>
      <img id="analysisPreview" alt="Vorschau des Screenshots" style="display:none;width:100%;max-height:360px;object-fit:contain;border-radius:12px;margin-top:12px;background:#060910">
      <div class="action-row"><button class="button" id="analyzeScreenshot">Screenshot auswerten</button></div>
      <p id="analysisStatus" class="muted"></p>
      <div id="analysisResult"></div>
    </div>
  `;
}

function remindersPage() {
  const reminders = read("reminders", []);
  return `
    <div class="page-head"><div><p class="eyebrow">Benachrichtigungen</p><h1>Erinnerungen</h1></div></div>
    <div class="card">
      <h2>Neue Erinnerung</h2>
      <div class="set-grid">
        <div class="field"><label>Titel</label><input id="reminderTitle" value="Training" placeholder="z. B. Krafttraining"></div>
        <div class="field"><label>Uhrzeit</label><input id="reminderTime" type="time" value="18:00"></div>
        <div class="field"><label>Wochentag</label><select id="reminderDay"><option value="*">Jeden Tag</option><option value="1">Montag</option><option value="2">Dienstag</option><option value="3">Mittwoch</option><option value="4">Donnerstag</option><option value="5">Freitag</option><option value="6">Samstag</option><option value="0">Sonntag</option></select></div>
      </div>
      <div class="field" style="margin-top:10px"><label>Aufgabe</label><input id="reminderMessage" value="Training starten und Daten erfassen." placeholder="Was soll ich tun?"></div>
      <div class="action-row">
        <button class="button" id="enableNotifications">Benachrichtigungen erlauben</button>
        <button class="button secondary" id="addReminder">Erinnerung speichern</button>
      </div>
      <p class="muted" style="margin-bottom:0">Auf dem iPhone: zum Home-Bildschirm hinzufügen und Mitteilungen erlauben. Die Website kann Erinnerungen nur auslösen, solange sie aktiv ist; für Push bei geschlossener App ist ein Push-Backend nötig.</p>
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
      <p class="muted">Exportiere deine Daten auf der bisherigen Website und importiere die JSON-Datei hier. Der Import ergänzt Einträge; bei gleichen Daten überschreibt die Importdatei den bisherigen Wert.</p>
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
function weekdayName(day) {
  return ["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"][Number(day)] || "Unbekannt";
}

function postNativeMessage(message) {
  const bridge = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.nativeBridge;
  if (!bridge) return false;
  bridge.postMessage(message);
  return true;
}

function syncNativeReminders(reminders = read("reminders",[])) {
  postNativeMessage({type:"notifications.schedule",reminders});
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
  const analysisImage = document.querySelector("#analysisImage");
  if (analysisImage) {
    analysisImage.addEventListener("change", () => {
      const file = analysisImage.files[0];
      const preview = document.querySelector("#analysisPreview");
      if (!file || !preview) return;
      preview.src = URL.createObjectURL(file);
      preview.style.display = "block";
    });
  }
  const analyzeButton = document.querySelector("#analyzeScreenshot");
  if (analyzeButton) {
    analyzeButton.addEventListener("click", async () => {
      const file = document.querySelector("#analysisImage").files[0];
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
        const response = await fetch("/api/analyze-screenshot", {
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
          const weights = read("weights",{});
          weights[iso] = Number(apply.dataset.weight);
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
    const reminders = read("reminders",[]);
    reminders.push(reminder);
    save("reminders",reminders);
    syncNativeReminders(reminders);
    location.reload();
  });
  document.querySelectorAll("[data-reminder-toggle]").forEach(input => input.addEventListener("change", () => {
    const reminders = read("reminders",[]);
    reminders[Number(input.dataset.reminderToggle)].enabled = input.checked;
    save("reminders",reminders);
    syncNativeReminders(reminders);
  }));
  document.querySelectorAll("[data-reminder-delete]").forEach(button => button.addEventListener("click", () => {
    const reminders = read("reminders",[]);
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
      .filter(([,value]) => value !== undefined && value !== null && value !== "")
      .sort(([dateA],[dateB]) => dateB.localeCompare(dateA))[0];
    if (!latest) { toast("Noch kein Gewicht gespeichert."); return; }
    if (!postNativeMessage({type:"health.saveWeight",date:latest[0],weightKg:Number(latest[1])})) {
      toast("Apple-Health-Export ist nur in der nativen iPhone-App verfügbar.");
    }
  });
  const saveWeights = document.querySelector("#saveWeights");
  if (saveWeights) saveWeights.addEventListener("click", () => {
    const weights = read("weights", {});
    document.querySelectorAll(".weight-input").forEach(input => {
      if (input.value) weights[input.dataset.date] = Number(input.value);
    });
    save("weights", weights); toast("Gewicht gespeichert");
  });
  const saveTraining = document.querySelector("#saveTraining");
  if (saveTraining) saveTraining.addEventListener("click", () => {
    const letter = location.hash.replace("#/tag-","").toUpperCase();
    const key = `training-${letter}`;
    const current = read(key, {});
    document.querySelectorAll("[data-ex]").forEach(input => {
      const ex = input.dataset.ex;
      current[ex] = current[ex] || {};
      if (input.value) current[ex][input.dataset.field] = input.value;
    });
    document.querySelectorAll("[data-cali]").forEach(input => {
      const ex = "cali-" + input.dataset.cali;
      current[ex] = current[ex] || {};
      if (input.value) current[ex][input.dataset.field] = input.value;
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
      const entries = read("customProgress",[]);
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
    save("customProgress",read("customProgress",[]).filter(entry => entry.id !== id));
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
      customProgress: read("customProgress",[])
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
    try {
      const data = JSON.parse(await file.text());
      const mapping = {
        weights:"weights",
        measurements:"measurements",
        trainingLogs:"trainingLogs",
        trainingA:"training-A",
        trainingB:"training-B",
        trainingC:"training-C",
        reminders:"reminders",
        customProgress:"customProgress"
      };
      const valid = Object.keys(mapping).some(key => data[key] && typeof data[key] === "object");
      if (!valid) throw new Error("Die Datei enthält keine erkannten Feuerwehr-Fit-Daten.");
      if (!window.confirm("Importierte Werte ergänzen vorhandene Einträge und können gleich datierte Einträge überschreiben. Fortfahren?")) return;
      for (const [sourceKey,targetKey] of Object.entries(mapping)) {
        if (!data[sourceKey] || typeof data[sourceKey] !== "object") continue;
        const existing = read(targetKey, {});
        if (Array.isArray(data[sourceKey])) {
          save(targetKey,[...existing,...data[sourceKey]]);
        } else {
          save(targetKey,{...existing,...data[sourceKey]});
        }
      }
      toast("Daten importiert");
    } catch (error) {
      toast(error.message || "Import fehlgeschlagen.");
    }
  });
}

function router() {
  closeMenu();
  const route = location.hash || "#/";
  document.querySelectorAll(".nav-link").forEach(a => a.classList.toggle("active", a.getAttribute("href") === route || (route === "#/" && a.getAttribute("href")==="#")));
  let html;
  if (route === "#/" || route === "#") html = home();
  else if (route === "#/tag-a") html = trainingPage("A");
  else if (route === "#/tag-b") html = trainingPage("B");
  else if (route === "#/tag-c") html = trainingPage("C");
  else if (route === "#/ausdauer") html = endurance();
  else if (route === "#/gewicht") html = weightPage();
  else if (route === "#/fortschritt") html = progressPage();
  else if (route === "#/analyse") html = analysisPage();
  else if (route === "#/erinnerungen") html = remindersPage();
  else if (route === "#/daten") html = dataPage();
  else if (route === "#/test") html = testPage();
  else if (route === "#/sicherheit") html = safety();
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
  const reminders = read("reminders",[]);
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
