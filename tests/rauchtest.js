// Rauchtest für die Schülerverwaltung: Beispieldaten laden, alle Reiter in allen Klassen/Fächern öffnen,
// zentrale Funktionen ausführen, JS-Fehler sammeln, Screenshots erstellen.
// Aufruf (im Projektordner): python3 -m http.server 8765  und dann  CHROME=/pfad/zu/chrome node tests/rauchtest.js
const { chromium } = require((() => { try { return require.resolve('playwright'); } catch (e) { return '/opt/npm-tools/node_modules/playwright'; } })());
const url = process.argv[2] || 'http://localhost:8765/index.html';
const out = process.argv[3] || 'tests/screenshots';
require('fs').mkdirSync(out, { recursive: true });

function sample() {
  const uid = (p, i) => p + i;
  const names = ['Müller, Anna', 'Schmidt, Ben', 'Öztürk, Can', 'Weber, Dana', "O'Neill, Eva", 'Fischer, Finn', 'Huber, Greta', 'Wagner, Hannes'];
  const mk = (cid) => names.map((n, i) => { const [a, b] = n.split(', '); return { id: uid(cid + 's', i), name: n, nachname: a, vorname: b, f: { Geschlecht: i % 2 ? 'm' : 'w', Geburtstag: '0' + (i + 1) + '.03.2011' } }; });
  const classes = [{ id: 'c9a', name: '9a', students: mk('c9a') }, { id: 'c10b', name: '10b', students: mk('c10b') }];
  const subjects = [
    { id: 'bwr9', classId: 'c9a', name: 'BwR' }, { id: 'wr9', classId: 'c9a', name: 'WR' }, { id: 'sp9', classId: 'c9a', name: 'Sport m' },
    { id: 'bwr10', classId: 'c10b', name: 'BwR' },
  ];
  const grades = []; let g = 0;
  for (const c of classes) for (const s of subjects.filter(x => x.classId === c.id && !/sport/i.test(x.name))) {
    c.students.forEach((st, i) => {
      grades.push({ id: 'g' + g++, lnId: 'ln-sa1-' + s.id, title: '1. Schulaufgabe', studentId: st.id, subjectId: s.id, cat: 'G', type: 'Schulaufgabe', grade: 1 + (i % 6), date: '2026-10-20', note: '' });
      if (i < 6) grades.push({ id: 'g' + g++, lnId: 'ln-ex1-' + s.id, title: '1. Stegreifaufgabe', studentId: st.id, subjectId: s.id, cat: 'K', type: 'Stegreifaufgabe', grade: 2 + (i % 4) * 0.5, date: '2026-11-10', note: '' });
      if (i < 3) grades.push({ id: 'g' + g++, lnId: 'ln-rab-' + s.id + i, indiv: true, title: 'Rechenschaftsablage', studentId: st.id, subjectId: s.id, cat: 'K', type: 'Rechenschaftsablage', grade: 3, date: '2026-11-24', note: 'gut' });
    });
  }
  const timetable = [
    { day: 1, period: 1, subjectId: 'bwr9' }, { day: 1, period: 2, subjectId: 'bwr9' }, { day: 3, period: 4, subjectId: 'wr9' },
    { day: 2, period: 5, subjectId: 'sp9' }, { day: 2, period: 6, subjectId: 'sp9' }, { day: 4, period: 3, subjectId: 'bwr10' }, { day: 5, period: 2, subjectId: 'bwr10' },
  ];
  const notes = [
    { id: 'n1', date: '2026-12-01', zeit: '14:00', art: 'Elterngespräch', studentId: 'c9as0', classId: 'c9a', teiln: 'Mutter', anlass: 'Leistungsstand', inhalt: 'Gespräch <b>test</b>', verein: '', wv: '2026-12-15', done: false, todos: [{ id: 't1', t: 'Rückmeldung geben', done: false, due: '2026-12-10' }] },
    { id: 'n2', date: '2026-12-07', zeit: '', art: 'Beobachtung', studentId: 'c9as1', classId: 'c9a', teiln: '', anlass: '', inhalt: 'Hat Hausaufgaben vergessen', verein: '', wv: '', done: false },
  ];
  const pad = [{ id: 'p1', title: 'Ideen Wandertag', text: 'Klettergarten #ausflug', date: '2026-12-03', updated: '2026-12-03T10:00:00.000Z', classId: 'c9a', todos: [{ id: 't2', t: 'Bus buchen', done: false, due: '2026-12-09' }] }];
  const sport = { sp9: { '2026-12-01': { c9as2: 'v', c9as3: 'pe' } } };
  return { classes, subjects, grades, checklists: [{ id: 'cl1', subjectId: 'bwr9', title: 'HA 12.11.', items: { c9as0: true } }], plans: {}, timetable, notes, extraFree: [], sport, attests: [], pad,
    settings: { periods: 8, wG: 2, wK: 1, typesG: ['Schulaufgabe'], typesK: ['Stegreifaufgabe', 'Kurzarbeit', 'Ausfrage', 'Rechenschaftsablage', 'Referat', 'Mitarbeit', 'Projekt'] },
    meta: { savedAt: '2026-12-06T10:00:00.000Z' } };
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errors = [];
  for (const vp of [{ n: 'pc', w: 1400, h: 900 }, { n: 'handy', w: 390, h: 844 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, locale: 'de-DE', timezoneId: 'Europe/Berlin', serviceWorkers: 'block', isMobile: vp.n === 'handy', hasTouch: vp.n === 'handy' });
    const page = await ctx.newPage();
    let where = 'start';
    page.on('pageerror', e => errors.push(`[${vp.n}] ${where}: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error' && !/xlsx|ERR_|Failed to load/.test(m.text())) errors.push(`[${vp.n}] ${where}: console ${m.text()}`); });
    await page.addInitScript(d => { localStorage.setItem('sv_backup', JSON.stringify(d)); }, sample());
    await page.goto(url);
    await page.waitForTimeout(300);
    // Daten wie per „Laden“ übernehmen
    await page.evaluate(async d => { await loadData(d); render(); }, sample());
    // Stoffplan-Termine erzeugen für alle Fächer
    for (const sub of ['bwr9', 'wr9', 'sp9', 'bwr10']) {
      where = 'genSlots ' + sub;
      await page.evaluate(sub => { const s = D.subjects.find(x => x.id === sub); curClass = s.classId; curSubject = sub; curTab = 'plan'; render();
        document.getElementById('pv').value = '2026-09-15'; document.getElementById('pb').value = '2027-07-30'; genSlots();
        const p = PL(); p.topics = Array.from({ length: 30 }, (_, i) => ({ title: 'Stunde ' + (i + 1), bereich: 'Lernbereich 1: Test', thema: 'Thema ' + (i % 3), note: '' })); save(); render(); }, sub);
    }
    const tabs = await page.evaluate(() => TABS.flatMap(x => x[1]).map(x => x[0]));
    for (const cid of ['c9a', 'c10b']) {
      for (const t of tabs) {
        where = `${cid}/${t}`;
        await page.evaluate(([cid, t]) => { curClass = cid; curSubject = null; curTab = t; render(); }, [cid, t]);
        await page.waitForTimeout(40);
        if (cid === 'c9a') await page.screenshot({ path: `${out}/${vp.n}-${t}.png`, fullPage: false });
      }
    }
    // weitere Abläufe
    const flows = {
      'Stundenplan ändern (Reflow)': () => { curTab = 'stdplan'; render(); setStd(4, 6, 'bwr9'); undoStd(); },
      'Doppelstunde trennen/verbinden': () => { curClass = 'c9a'; curSubject = 'bwr9'; curTab = 'plan'; render(); autoMerge(PL(), '2026-09-15'); render(); splitSlot(PL().slots.findIndex(s => s.ps)); },
      'Ausfall-Termine': () => { applyFree(); render(); },
      'Notenberechnung': () => { const r = calc('c9as0', 'bwr9'); if (!(r.t > 0)) throw new Error('calc ohne Ergebnis'); },
      'Tagebuch Schüler': () => { curClass = 'c9a'; tbStud = 'c9as0'; curTab = 'tagebuch'; render(); },
      'Notenkonferenz': () => { curClass = 'c9a'; curTab = 'konf'; render(); },
      'Halbjahr 2': () => { curClass = 'c9a'; curSubject = 'bwr9'; nHJ = 2; curTab = 'noten'; render(); nHJ = null; },
      'Neuer LN Formular': () => { curClass = 'c9a'; curSubject = 'bwr9'; lnEdit = 'new'; curTab = 'noten'; render(); lnEdit = null; render(); },
    };
    for (const [n, f] of Object.entries(flows)) { where = n; try { await page.evaluate(f); } catch (e) { errors.push(`[${vp.n}] ${n}: ${e.message.split('\n')[0]}`); } }
    try {
      const chk = async (n, f) => { where = n; try { const r = await page.evaluate(f); if (r !== true) errors.push(`[${vp.n}] ${n}: ${JSON.stringify(r)}`); } catch (e) { errors.push(`[${vp.n}] ${n}: ${e.message.split('\n')[0]}`); } };
      const closeDlg = (i) => page.evaluate(i => document.querySelectorAll('.mbg .mbt button')[i]?.click(), i);
      // 1) Neuerer Browser-Stand mit anderen Noten -> Nachfrage
      await chk('Konfliktprüfung startet', async () => { const loc = JSON.parse(localStorage.getItem('sv_backup')); loc.meta.savedAt = '2026-12-07T09:00:00.000Z'; loc.grades[0].grade = 6; localStorage.setItem('sv_backup', JSON.stringify(loc));
        const f = JSON.parse(JSON.stringify(loc)); f.meta.savedAt = '2026-12-06T09:00:00.000Z'; f.grades[0].grade = 1; window._p = loadData(f); await new Promise(r => setTimeout(r, 50)); return !!document.querySelector('.mbg') || 'keine Nachfrage bei abweichenden Noten'; });
      await closeDlg(0);
      await chk('Konfliktprüfung: neuerer Stand behalten', async () => { await window._p; return D.grades[0].grade === 6 || 'Note ' + D.grades[0].grade; });
      // 2) Datei-Modus mit simulierter OneDrive-Datei
      await chk('Datei-Modus speichert', async () => {
        window.FAKE = { txt: JSON.stringify(D), lm: Date.now() - 60000 };
        fh = { name: 'schuelerdaten.json', getFile: async () => ({ lastModified: FAKE.lm, text: async () => FAKE.txt }), createWritable: async () => { let b = ''; return { write: async t => { b = t; }, close: async () => { FAKE.txt = b; FAKE.lm = Date.now(); } }; } };
        mode = 'datei'; fStamp = FAKE.lm; D.classes[0].name = '9a'; await save(); return JSON.parse(FAKE.txt).meta.savedAt === D.meta.savedAt || 'nicht geschrieben'; });
      await chk('Fremde Änderung wird beim Zurückkehren übernommen', async () => {
        const o = JSON.parse(FAKE.txt); o.classes[0].name = '9a-Handy'; o.meta.savedAt = new Date(Date.now() + 5000).toISOString(); FAKE.txt = JSON.stringify(o); FAKE.lm = Date.now() + 5000;
        await checkExternal(); return D.classes.find(c => c.id === 'c9a').name === '9a-Handy' || 'nicht übernommen'; });
      await chk('Überschreiben fremder Änderung wird verhindert', async () => {
        const o = JSON.parse(FAKE.txt); o.classes[0].name = '9a-Handy2'; FAKE.txt = JSON.stringify(o); FAKE.lm = Date.now() + 10000;
        D.classes.find(c => c.id === 'c9a').name = 'lokal'; window._s = save(); await new Promise(r => setTimeout(r, 100)); return !!document.querySelector('.mbg') || 'keine Warnung'; });
      await page.evaluate(() => { window._dl = 0; HTMLAnchorElement.prototype.click = function () { if (this.download) window._dl++; }; });
      await closeDlg(0);
      await chk('… Datei-Stand geladen, eigener Stand gesichert', async () => { await window._s; return (D.classes.find(c => c.id === 'c9a').name === '9a-Handy2' && window._dl === 1) || [D.classes.find(c => c.id === 'c9a').name, window._dl]; });
      await page.evaluate(() => { mode = null; fh = null; });
      // 3) Schuljahr wechseln
      await page.evaluate(() => { curTab = 'einst'; render(); sjPreset('2027/28'); });
      await page.waitForTimeout(50); await closeDlg(0); await page.waitForTimeout(50);
      await chk('Schuljahr 2027/28', () => (SJ.name === '2027/28' && D.settings.hjEnd === '2028-02-18' && $('#sjname').textContent.includes('2027/28') && freeName('2027-11-17') === 'Buß- und Bettag') || [SJ.name, D.settings.hjEnd]);
      await page.evaluate(() => { sjEdit(); });
      await page.waitForTimeout(50);
      await page.evaluate(() => { document.querySelector('.mbg textarea').value += '\n23.06.2028 Schulfest'; });
      await closeDlg(0); await page.waitForTimeout(50);
      await chk('Schuljahr bearbeitet', () => freeName('2028-06-23') === 'Schulfest' || D.settings.sj);
      await page.evaluate(() => { D.settings.sj = null; render(); });
      // 4) Sonderzeichen in Einstellungen
      await chk('Mündlich-Haken mit Apostroph', () => { D.settings.typesK.push("Lehrer's Test"); curTab = 'einst'; render(); const cb = document.querySelector('input[data-t="Lehrer\'s Test"]'); cb.click(); return D.settings.oralTypes.includes("Lehrer's Test") || 'nicht gesetzt'; });
      // 5) Fach löschen räumt Stundenplan auf
      await page.evaluate(() => { curClass = 'c9a'; curTab = 'faecher'; render(); delSub('wr9'); });
      await page.waitForTimeout(50); await closeDlg(0); await page.waitForTimeout(50);
      await chk('Fach gelöscht ohne Reste im Stundenplan', () => (!D.timetable.some(t => t.subjectId === 'wr9') && !D.subjects.some(s => s.id === 'wr9')) || 'Reste vorhanden');
      // 6) Handy: Speicherleiste ein-/ausklappen
      if (vp.n === 'handy') {
        await page.evaluate(() => { curTab = 'heute'; render(); });
        await chk('Speicherleiste eingeklappt', () => getComputedStyle(document.querySelector('.sbtns')).display === 'none' || 'sichtbar');
        await page.click('.sbinfo');
        await chk('Speicherleiste ausgeklappt', () => getComputedStyle(document.querySelector('.sbtns')).display !== 'none' || 'unsichtbar');
        await page.screenshot({ path: `${out}/handy-speicherleiste-offen.png` });
        await page.click('.sbinfo');
      }
    } catch (e) { errors.push(`[${vp.n}] Abbruch bei ${where}: ${e.message.split('\n')[0]}`); }
    // Escaping-Test: Typ mit Apostroph in den Einstellungen
    where = 'einst mit Sonderzeichen';
    await page.evaluate(() => { D.settings.typesK.push("Lehrer's Test"); curTab = 'einst'; render(); });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (vp.n === 'handy' && overflow > 2) errors.push(`[handy] Seite breiter als Bildschirm (+${overflow}px) im Reiter Einstellungen`);
    await ctx.close();
  }
  await browser.close();
  console.log(errors.length ? 'FEHLER:\n' + [...new Set(errors)].join('\n') : 'Keine Fehler.');
})();
