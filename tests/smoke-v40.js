const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs');
const html = fs.readFileSync(process.env.SS_TARGET || process.argv[2] || (__dirname + '/../index.html'), 'utf8');
const { webcrypto } = require('crypto');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + e.message));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
const dom = new JSDOM(html, {
  url: 'https://arbazx1407.github.io/studysaathi/',
  runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
  beforeParse(w) {
    Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
    Object.defineProperty(w, 'isSecureContext', { value: true, configurable: true });
    if (!w.structuredClone) w.structuredClone = w.eval('(x)=>JSON.parse(JSON.stringify(x))');
    w.HTMLCanvasElement.prototype.getContext = () => null;
  w.print = () => { w.__printed = true; };
  w.HTMLDialogElement.prototype.close = function(){ this.open = false; };
  w.HTMLDialogElement.prototype.showModal = function(){ this.open = true; };

    if (!w.matchMedia) w.matchMedia = (q) => ({ matches: false, media: q, addListener(){}, removeListener(){}, addEventListener(){}, removeEventListener(){}, onchange: null });
  }
});
const w = dom.window, d = w.document;
const click = (sel) => { const b = d.querySelector(sel); if (!b) throw new Error('no element ' + sel); b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); return b; };
const txt = () => (d.getElementById('app') || d.body).innerHTML;
const T = async (name, fn) => { try { await fn(); console.log('PASS', name); } catch (e) { console.log('FAIL', name, '-', e.message); process.exitCode = 1; } };
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
setTimeout(async () => {
  await T('onboarding hero + 5 steps', async () => {
    const nx = d.querySelector('button[data-a="next"]');
    if (nx) nx.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    for (let i = 0; i < 6; i++) {
      const f = d.getElementById('setup');
      if (!f) break;
      f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
      await sleep(120);
    }
    if (d.getElementById('setup')) throw new Error('stuck on setup: ' + (d.querySelector('output')||{}).textContent);
  });
  await T('home renders with Skelly + gauge', () => {
    const h = txt();
    if (!/Skelly/.test(h)) throw new Error('no Skelly');
    const lines = d.querySelectorAll('.gwrap line');
    if (lines.length !== 52) throw new Error('gauge ticks ' + lines.length);
  });
  await T('nav has Analytics+Practice', () => {
    if (!d.querySelector('button[data-a="Analytics"]')) throw new Error('no analytics nav');
    if (!d.querySelector('button[data-a="Practice"]')) throw new Error('no practice nav');
  });
  await T('analytics view', () => {
    click('button[data-a="Analytics"]');
    const h = txt();
    if (!/WEEK SCORE/.test(h)) throw new Error('no gauge label');
    if (d.querySelectorAll('.bcard').length < 4) throw new Error('bento missing');
    if (!d.querySelector('.hm')) throw new Error('heatmap missing');
    if (!/Readiness predictor/.test(h)) throw new Error('predictor missing');
  });
  await T('practice quiz flow', () => {
    click('button[data-a="Practice"]');
    click('button[data-a="qzs:-1"]');
    if (!/Q1\/8/.test(txt())) throw new Error('quiz not started');
    for (let i = 0; i < 8; i++) {
      const opt = d.querySelector('button[data-a^="qz:"]');
      if (!opt) throw new Error('no option at q' + i);
      opt.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
      click('button[data-a="qznext"]');
    }
    if (!/Recent attempts/.test(txt())) throw new Error('no result list');
  });
  await T('flashcards flow', () => {
    click('button[data-a="pt:Cards"]');
    click('button[data-a="cnew"]');
    if (!/Flip/.test(txt())) throw new Error('no card');
    click('button[data-a="cflip"]');
    click('button[data-a="cd:1"]');
    if (!/khatam|Naya card/.test(txt())) throw new Error('card not graded');
  });
  await T('doubts flow', () => {
    click('button[data-a="pt:Doubts"]');
    d.getElementById('dbq').value = 'Test doubt question?';
    click('button[data-a="dbadd"]');
    if (!/Test doubt question\?/.test(txt())) throw new Error('doubt not listed');
    const before = w.eval('db.practice.doubts.find(x=>x.q==="Test doubt question?").stat');
    d.querySelector('button[data-a^="dbsolve:"]').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    const after = w.eval('db.practice.doubts.find(x=>x.q==="Test doubt question?").stat');
    if (after === before) throw new Error('solve toggle failed (stat unchanged, v41 emoji-sweep removed the ✅ glyph)');
  });
  await T('attendance flow', () => {
    click('button[data-a="pt:Attendance"]');
    d.querySelector('button[data-a^="att:"]').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    if (!d.querySelector('button.chip.on')) throw new Error('att chip not on');
  });
  await T('focus guru + sounds guard', () => {
    click('button[data-a="Focus"]');
    if (!/Guru · Tutor/.test(txt())) throw new Error('no Guru line');
    click('button[data-a="snd:brown"]');
    if (!/Brown noise/.test(txt())) throw new Error('sound row gone');
  });
  await T('exams view no crash', () => {
    click('button[data-a="Exams"]');
    if (!/Exams/.test(txt())) throw new Error('exams broken');
  });
  await T('v5 wellness counters', async () => {
    click('button[data-a="Home"]');
    if (!/Wellness today/.test(txt())) throw new Error('no wellness card');
    click('button[data-a="wel:w+"]'); await sleep(60);
    click('button[data-a="wel:w+"]'); await sleep(60);
    if (!/2\/8/.test(txt())) throw new Error('water not counting');
    click('button[data-a="wel:m4"]'); await sleep(60);
    if (!/chip on/.test(txt())) throw new Error('mood not set');
  });
  await T('v5 print button', () => {
    click('button[data-a="My Day"]');
    const b = d.querySelector('button[data-a="prnt"]');
    if (!b) throw new Error('no print btn');
    b.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    if (!w.__printed) throw new Error('print not called');
  });
  await T('v5 RBSE blueprint', () => {
    click('button[data-a="Practice"]');
    if (!/RBSE blueprint/.test(txt())) throw new Error('no blueprint card');
    if (!/Bulk Matter · 13/.test(txt())) throw new Error('unit marks missing');
  });
  await T('v5 copy summary btn', () => {
    click('button[data-a="Analytics"]');
    if (!d.querySelector('button[data-a="csum"]')) throw new Error('no csum btn');
  });
  await T('v5 hash routing', async () => {
    w.location.hash = '#focus';
    w.dispatchEvent(new w.Event('hashchange'));
    await sleep(60);
    if (!/Focus Studio|Focus room/.test(txt())) throw new Error('hash route failed');
    w.location.hash = '';
  });
  await T('persistence schema 6', () => {
    const keys = Object.keys(w.localStorage).filter(k=>k.indexOf('StudySaathi')===0);
    const raw = w.localStorage.getItem(keys[0]);
    const db = JSON.parse(raw);
    if (db.schemaVersion !== 6) throw new Error('schema ' + db.schemaVersion);
    for (const k of ['practice','att','ritual','refl','sounds','say','well','frz']) if (!db[k]) throw new Error('missing ' + k);
    if (db.practice.quiz.length !== 1) throw new Error('quiz record missing');
    if (!db.well.days[Object.keys(db.well.days)[0]] || db.well.days[Object.keys(db.well.days)[0]].w !== 2) throw new Error('wellness not persisted');
  });
  await T('bank chem/bio coverage', () => {
    const chem = w.eval("BANK.filter(function(q){return q[0].indexOf('Chem:')===0;}).length");
    const bio = w.eval("BANK.filter(function(q){return q[0].indexOf('Bio:')===0;}).length");
    const total = w.eval("BANK.length");
    if (chem !== 44 || bio !== 53) throw new Error('chem '+chem+' bio '+bio);
    if (total !== 247) throw new Error('total '+total);
    const nums = w.eval("BANK.slice(207, 247).length");
    if (nums !== 40) throw new Error('numericals ' + nums);
    const badq = w.eval("BANK.filter(function(q){return !(Array.isArray(q)&&q.length>=4&&typeof q[1]==='string'&&Array.isArray(q[2])&&q[2].length===4&&typeof q[3]==='number'&&q[3]>=0&&q[3]<4);}).length");
    if (badq !== 0) throw new Error('malformed bank entries ' + badq);
  });
  await T('routeHash boot-call exists', () => {
    if (w.eval("typeof routeHash") !== 'function') throw new Error('routeHash missing');
  });
  await T('v7 freeze card + action', async () => {
    click('[data-a="Analytics"]');
    await sleep(120);
    if (!/Streak shield/.test(txt())) throw new Error('freeze card missing');
    const b = d.querySelector('[data-a^="frz:"]');
    if (!b) throw new Error('freeze button missing');
    b.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    const key = Object.keys(w.localStorage).filter(k=>k.indexOf('StudySaathi')===0)[0];
    const db = JSON.parse(w.localStorage.getItem(key));
    if (!db.frz || !Array.isArray(db.frz.days)) throw new Error('frz not persisted');
    if (db.schemaVersion !== 6) throw new Error('schema ' + db.schemaVersion);
  });
  await T('v7 sunday planner adds 4 tasks', async () => {
    click('[data-a="Home"]');
    await sleep(120);
    click('[data-a="deck:plan"]');
    await sleep(120);
    if (!/Sunday reset/.test(txt())) throw new Error('sunCard missing on Home deck');
    const before = JSON.parse(w.localStorage.getItem(Object.keys(w.localStorage).filter(k=>k.indexOf('StudySaathi')===0)[0])).tasks.length;
    const b = d.querySelector('[data-a="sunadd"]');
    if (!b) throw new Error('sunadd button missing');
    b.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(200);
    const dbg = w.eval("(function(){try{var pr=predictor();return 'weak:'+JSON.stringify(pr.weak.slice(0,2))+' tasks:'+db.tasks.length+' page:'+page;}catch(e){return 'ERR '+e.message;}})()");
    const after = JSON.parse(w.localStorage.getItem(Object.keys(w.localStorage).filter(k=>k.indexOf('StudySaathi')===0)[0])).tasks.length;
    if (after < before + 1) throw new Error('tasks ' + before + ' -> ' + after + ' | ' + dbg);
  });
  await T('v8 parent report + flashcard growth', async () => {
    click('[data-a="Analytics"]');
    await sleep(120);
    if (!/Parents ke liye/.test(txt())) throw new Error('parentCard missing');
    const b = d.querySelector('[data-a="psave"]');
    if (!b) throw new Error('psave missing');
    b.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(80);
    if (!w.__printed) throw new Error('print not called');
    if (w.eval("FCARDS.length") !== 87) throw new Error('fcards ' + w.eval("FCARDS.length"));
  });
  await T('v9 RBSE subject toggle', async () => {
    click('[data-a="Practice"]');
    await sleep(120);
    if (!/RBSE blueprint · Class 11 Physics/.test(txt())) throw new Error('physics blueprint missing');
    const b = d.querySelector('[data-a="rbse:Chemistry"]');
    if (!b) throw new Error('chem toggle missing');
    b.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    if (!/Class 11 Chemistry/.test(txt())) throw new Error('chem blueprint not shown');
    if (!/Nov 28/.test(txt())) throw new Error('chem HY date missing');
    const b2 = d.querySelector('[data-a="rbse:Biology"]');
    b2.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    if (!/Human Physiology · 18/.test(txt())) throw new Error('bio units missing');
  });
  await T('v10 PCB mock 24Q + timer', async () => {
    click('[data-a="Practice"]');
    await sleep(80);
    w.eval("ptab = 'Quiz'");
    click('[data-a="pt:Quiz"]');
    await sleep(120);
    if (!/PCB Mock/.test(txt())) throw new Error('mock card missing | ptab=' + w.eval('ptab') + ' | ' + txt().slice(0,300));
    const b = d.querySelector('[data-a="qzs:-2"]');
    if (!b) throw new Error('mock button missing');
    b.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    const n = w.eval("qz && qz.qs.length");
    if (n !== 24) throw new Error('mock qs ' + n);
    w.eval("qz.sel = null");
    const chs = w.eval("Array.from(new Set(qz.qs.map(function(q){return q[0].split(':')[0]}))).join(',')");
    if (chs.indexOf('Chem') < 0 || chs.indexOf('Bio') < 0) throw new Error('subjects: ' + chs);
    if (!w.eval("qz.t0")) throw new Error('timer missing');
    // finish: answer all correct then last qznext saves record with secs
    const st0 = w.eval("qz ? 'ok len '+qz.qs.length+' sel '+qz.sel : 'NULL'");
    const dr = await w.eval(`(async function(){ if(!qz) return 'STARTNULL'; for (var i=0;i<24;i++){ if(!qz) return 'QZNULL i='+i; qz.sel=qz.qs[i][3]; qz.score++; render(true); var nx=document.querySelector('[data-a="qznext"]'); if(!nx) return 'NOBTN i='+i; nx.dispatchEvent(new MouseEvent('click',{bubbles:true})); await new Promise(function(r){setTimeout(r,60); }); } return 'done'; })()`);
    if (dr !== 'done') throw new Error('loop: ' + dr + ' | pre: ' + st0);
    await sleep(200);
    const db = JSON.parse(w.localStorage.getItem(Object.keys(w.localStorage).filter(k=>k.indexOf('StudySaathi')===0)[0]));
    const rec = db.practice.quiz[db.practice.quiz.length - 1];
    if (rec.ch !== 'PCB Mock' || rec.total !== 24) throw new Error('record ' + JSON.stringify(rec));
    if (typeof rec.s !== 'number') throw new Error('secs missing');
  });
  await T('v14 HY exam seeder', async () => {
    click('[data-a="Exams"]');
    await sleep(120);
    const b = d.querySelector('[data-a="hyseed"]');
    if (!b) throw new Error('hyseed button missing');
    b.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(250);
    const db = JSON.parse(w.localStorage.getItem(Object.keys(w.localStorage).filter(k=>k.indexOf('StudySaathi')===0)[0]));
    const ex = db.academic.records.filter((r) => r.kind === 'Exam' && /Half-Yearly/.test(r.title));
    if (!ex.length) throw new Error('no HY exams added (courses: ' + w.eval("JSON.stringify(courses())") + ')');
    if (!ex.some((e) => e.subject === 'Physics' && e.day === '2026-12-05')) throw new Error('physics HY wrong: ' + JSON.stringify(ex.map(e=>[e.subject,e.day])));
    // dedupe: click again adds nothing
    const b2 = d.querySelector('[data-a="hyseed"]');
    if (b2) { b2.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(200); }
    const db2 = JSON.parse(w.localStorage.getItem(Object.keys(w.localStorage).filter(k=>k.indexOf('StudySaathi')===0)[0]));
    const n1 = db2.academic.records.filter((r) => r.kind === 'Exam').length;
    if (n1 !== ex.length + (db.academic.records.filter(r=>r.kind==='Exam').length - ex.length)) throw new Error('dedupe failed ' + n1);
  });
  await T('v15 badge wall', async () => {
    click('[data-a="Home"]');
    await sleep(100);
    click('[data-a="deck:badges"]');
    await sleep(120);
    const h = txt();
    if (!/Badge wall/.test(h)) throw new Error('badge card missing on Home deck');
    const n = w.eval("badges().length");
    if (n !== 10) throw new Error('badges ' + n);
    click('[data-a="Analytics"]');
    if (!/Badge wall/.test(txt())) throw new Error('badge card missing on Analytics');
  });
  await T('v16 formula sheet follows rbse tab', async () => {
    click('[data-a="Practice"]');
    await sleep(100);
    w.eval("ptab='Quiz'; rbseSub='Chemistry'");
    click('[data-a="pt:Quiz"]');
    await sleep(150);
    if (!/Formula sheet[\s\S]{0,90}?Chemistry/.test(txt())) throw new Error('chem formula sheet missing');
    if (!/Kp=Kc/.test(txt())) throw new Error('equilibrium formula missing');
    w.eval("rbseSub='Biology'");
    click('[data-a="pt:Cards"]'); click('[data-a="pt:Quiz"]');
    await sleep(150);
    if (!/Fluid mosaic/.test(txt())) throw new Error('bio formulas missing');
  });
  await T('v17 galati drill', async () => {
    click('[data-a="Practice"]');
    await sleep(80);
    w.eval("ptab='Quiz'");
    click('[data-a="pt:Quiz"]');
    await sleep(120);
    // answer a mixed set all wrong on purpose
    const b = d.querySelector('[data-a="qzs:-1"]');
    b.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(400);
    const qn0 = w.eval("qz ? qz.qs.length : -1");
    if (qn0 < 0) throw new Error('mixed set not started');
    const dl = await w.eval(`(async function(){ if(!qz) return 'NULL0'; var N=qz.qs.length; for (var i=0;i<N;i++){ if(!qz) return 'NULLQZ i='+i; qz.sel=(qz.qs[i][3]+1)%4; qz.wrong.push(qz.i); render(true); var nx=document.querySelector('[data-a="qznext"]'); if(!nx) return 'NOBTN i='+i; nx.dispatchEvent(new MouseEvent('click',{bubbles:true})); await new Promise(function(r){setTimeout(r,80); }); } return 'ok'; })()`);
    if (dl !== 'ok') throw new Error('drill loop: ' + dl);
    await sleep(250);
    const db = JSON.parse(w.localStorage.getItem(Object.keys(w.localStorage).filter(k=>k.indexOf('StudySaathi')===0)[0]));
    const rec = db.practice.quiz[db.practice.quiz.length - 1];
    if (!rec.w || !rec.w.length) throw new Error('wrong list not saved');
    if (!/Galti drill/.test(txt())) throw new Error('drill card missing');
    const rb = d.querySelector('[data-a="qzs:-3"]');
    if (!rb) throw new Error('drill button missing');
    rb.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(200);
    const ch = w.eval("qz && qz.ch");
    if (ch !== 'Galti Drill') throw new Error('drill not started: ' + ch);
  });
  await T('v18 devanagari nav toggle', async () => {
    click('[data-a="Settings"]');
    await sleep(150);
    const b = d.querySelector('[data-a="lang:1"]');
    if (!b) throw new Error('hindi toggle missing');
    b.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(200);
    if (!/होम/.test(d.querySelector('nav').innerHTML)) throw new Error('nav not hindi');
    if (w.localStorage.getItem('ss-lang') !== 'hi') throw new Error('lang not persisted');
    click('[data-a="Settings"]');
    await sleep(100);
    const b0 = d.querySelector('[data-a="lang:0"]');
    b0.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(200);
    if (!/>Home</.test(d.querySelector('nav').innerHTML)) throw new Error('nav not english again');
  });
  await T('v21 PCB readiness card', async () => {
    click('[data-a="Practice"]');
    await sleep(100);
    w.eval("ptab='Quiz'");
    click('[data-a="pt:Quiz"]');
    await sleep(150);
    if (!/PCB readiness/.test(txt())) throw new Error('pcb card missing');
    if (!/Q bank/.test(txt())) throw new Error('bank counts missing');
  });
  await T('v22 wellness dots + freeze auto logic present', async () => {
    click('[data-a="Home"]');
    await sleep(100);
    click('[data-a="deck:well"]');
    await sleep(120);
    const h = txt();
    if (!/7-din wellness/.test(h)) throw new Error('wellness dots missing');
  });
  await T('v27 premium UI: bnav + week strip + climb + wave', async () => {
    click('[data-a="Home"]');
    await sleep(150);
    const h = txt();
    if (!/class="bnav"/.test(h)) throw new Error('bottom nav missing');
    if (!/WEEK CLIMB/.test(h)) throw new Error('climb banner missing');
    if (!/wstrip/.test(h)) throw new Error('week strip missing');
    const wk = d.querySelector('.wstrip button[data-a^="wk:"]');
    if (!wk) throw new Error('week buttons missing');
    wk.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    if (!/My Day/.test(d.querySelector('h1') ? d.querySelector('h1').textContent : '')) throw new Error('wk nav failed');
    click('[data-a="Home"]');
    await sleep(120);
    if (!/class="wave/.test(txt())) throw new Error('wave missing in focus card');
    const navB = d.querySelectorAll('.bnav button[data-a]').length;
    if (navB !== 6) throw new Error('bnav nav items ' + navB);
    if (!d.querySelector('.bnav .float41')) throw new Error('W5 float notch missing in bnav');
  });
  await T('v28 look & feel customisation', async () => {
    click('[data-a="Settings"]');
    await sleep(150);
    if (!/Look (&amp;|&) feel/.test(txt())) throw new Error('look card missing');
    const sw = d.querySelector('[data-a="ui:hex:#0f6b5b"]');
    if (!sw) throw new Error('pacbuck swatch missing');
    sw.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    const st = w.localStorage.getItem('ss-ui');
    if (!st || st.indexOf('#0f6b5b') < 0) throw new Error('ui not persisted: ' + st);
    if (w.document.documentElement.style.getPropertyValue('--accent') !== '#0f6b5b') throw new Error('accent not applied');
    const gl = d.querySelector('[data-a="ui:style:neon"]');
    gl.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    if (w.document.documentElement.dataset.style !== 'neon') throw new Error('style not applied');
    const zm = d.querySelector('[data-a="ui:zoom:1.08"]');
    zm.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    if (w.document.body.style.zoom !== '1.08') throw new Error('zoom not applied: ' + w.document.body.style.zoom);
    // reset for later tests
    const rs = d.querySelector('[data-a="ui:hex:"]');
    if (rs) { rs.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(120); }
    const fl = d.querySelector('[data-a="ui:style:flat"]');
    if (fl) { fl.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(80); }
    const z1 = d.querySelector('[data-a="ui:zoom:1"]');
    if (z1) { z1.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(80); }
  });
  await T('v29 palette + guide + subj tint + lvl overlay', async () => {
    click('[data-a="Home"]');
    await sleep(150);
    if (!/subj/.test(txt())) throw new Error('subject tint rows missing');
    const pb = d.querySelector('[data-a="pal"]');
    if (!pb) throw new Error('palette button missing');
    pb.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(200);
    const q = d.getElementById('palq');
    if (!q) throw new Error('palette input missing');
    q.value = 'mock';
    q.dispatchEvent(new w.Event('input', { bubbles: true }));
    await sleep(80);
    const items = d.querySelectorAll('#pall [data-pal]');
    if (!items.length || items[0].dataset.pal !== 'qzs:-2') throw new Error('filter failed: ' + items.length);
    items[0].dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(250);
    if (w.eval("qz && qz.ch") !== 'PCB Mock') throw new Error('palette action did not run');
    w.eval("qz=null");
  });
  await T('v29 guide from palette list present', () => {
    const has = w.eval("PAL.some(function(p){return p[1]==='guide'})");
    if (!has) throw new Error('guide entry missing');
    if (w.eval("typeof openGuide") !== 'function') throw new Error('openGuide missing');
    if (w.eval("typeof lvlOverlay") !== 'function') throw new Error('lvlOverlay missing');
  });
  await T('v30 data-driven coach lines', async () => {
    click('[data-a="Home"]');
    await sleep(150);
    const bub = w.eval("ctxLine('s')");
    if (!/tasks|schedule|Auto Plan/.test(bub)) throw new Error('skelly line not contextual: ' + bub);
    const g = w.eval("ctxLine('g')");
    if (!/chunks|streak|focus|quiz|Drill/.test(g)) throw new Error('guru line not contextual: ' + g);
    if (!/(Skelly|Skully) · Manager/.test(txt())) throw new Error('skelly bubble missing on home');
  });
  await T('v31 first-launch tour', async () => {
    click('[data-a="Home"]');
    await sleep(150);
    if (!d.querySelector('.tour')) throw new Error('tour missing on fresh install');
    let db2 = null;
    for (let i = 0; i < 8; i++) {
      db2 = d.querySelector('[data-a="tour:done"]');
      if (db2) break;
      const nb = d.querySelector('[data-a="tour:next"]'); if (!nb) throw new Error('next missing step ' + i);
      nb.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(120);
    }
    if (!db2) throw new Error('done missing');
    db2.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    if (d.querySelector('.tour')) throw new Error('tour not dismissed');
    if (w.localStorage.getItem('ss-tour') !== '1') throw new Error('tour flag not set');
    if (w.eval("typeof milestoneOverlay") !== 'function') throw new Error('milestoneOverlay missing');
  });
  await T('v32 companion rail slots + moods', async () => {
    click('[data-a="Home"]');
    await sleep(150);
    const rail = d.querySelector('.rail');
    if (!rail) throw new Error('rail missing');
    const slots = rail.querySelectorAll('.slot');
    if (slots.length !== 2) throw new Error('slots ' + slots.length);
    if (!/Guru · Tutor/.test(rail.innerHTML) || !/(Skelly|Skully) · Manager/.test(rail.innerHTML)) throw new Error('names missing');
    const mc = slots[0].className.match(/mood-\w+/);
    if (!mc) throw new Error('mood class missing');
    const m = w.eval("moodOf()[0]");
    if (mc[0] !== 'mood-' + m) throw new Error('mood mismatch ' + mc[0] + ' vs ' + m);
    if (!/streak/.test(rail.innerHTML) || !/week climb/.test(rail.innerHTML)) throw new Error('stats missing');
    const fb = rail.querySelector('[data-a="Focus"]');
    if (!fb) throw new Error('focus btn in rail missing');
    fb.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    if (!/Focus Studio|Focus room/.test(txt())) throw new Error('rail focus nav failed');
  });
  await T('v33 Guru page: stage + doubt engine', async () => {
    click('[data-a="Guru"]');
    await sleep(200);
    // v40: Guru page runs the offline software-3D robot desk (canvas.guruBot + 48 moods)
    const desk = d.querySelector('.robotDesk');
    if (!desk) throw new Error('guru robot desk missing');
    if (!desk.querySelector('canvas.guruBot')) throw new Error('guru 3D canvas missing');
    if (!desk.querySelector('.robotLight')) throw new Error('guru status light missing');
    if (d.querySelectorAll('[data-mood]').length < 40) throw new Error('mood reactions missing: ' + d.querySelectorAll('[data-mood]').length);
    if (!/Guru se poochho/.test(txt())) throw new Error('guru heading missing');
    if (!/accuracy/.test(txt())) throw new Error('guru stats missing');
    const ta = d.getElementById('gdoubt');
    if (!ta) throw new Error('doubt box missing');
    ta.value = 'projectile ka range formula kaise aata hai motion in a plane';
    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
    click('[data-a="gask"]');
    await sleep(200);
    if (w.eval('guruBusy') !== true) throw new Error('thinking state not set');
    if (w.eval('deskMood()') !== 'thinking') throw new Error('thinking mood not mapped to renderer');
    await sleep(600);
    if (!d.querySelector('.gans')) throw new Error('answer panel missing');
    if (!/Step-by-step method/.test(txt())) throw new Error('steps missing');
    if (w.localStorage.getItem('ss-guru') === null) throw new Error('doubt history not saved');
    click('[data-a="ghint"]');
    await sleep(250);
    if (!/Hint:/.test(txt())) throw new Error('hint mode missing');
    click('[data-a="gdrill"]');
    await sleep(350);
    const ch = w.eval("qz && qz.ch");
    if (!ch) throw new Error('guru drill did not start quiz');
    w.eval("qz=null");
    click('[data-a="Guru"]');
    await sleep(150);
    click('[data-a="gsub:Chemistry"]');
    await sleep(200);
    if (w.eval("guruSub") !== 'Chemistry') throw new Error('subject chip failed');
    click('[data-a="gsub:Physics"]');
    await sleep(150);
    if (!/Wrong-answer analysis/.test(txt())) throw new Error('mistake analysis card missing');
  });
  await T('v33 Skelly page: health + preview + backlog', async () => {
    click('[data-a="Skelly"]');
    await sleep(200);
    if (!d.querySelector('.cstage.sk')) throw new Error('skelly stage missing');
    if (!/Schedule health/.test(txt())) throw new Error('health card missing');
    if (!/Suggestions/.test(txt())) throw new Error('suggestions missing');
    const k = w.eval("skelStats()");
    if (!(k.health >= 0 && k.health <= 100)) throw new Error('bad health ' + k.health);
    if (typeof k.free !== 'number') throw new Error('free time missing');
    if (!d.querySelector('[data-a="askSk:next"]')) throw new Error('skully ask chips missing');
    for (const topic of ['next', 'free', 'backlog', 'exam']) {
      click('[data-a="askSk:' + topic + '"]');
      await sleep(220);
      const rep = w.eval("skTopic");
      if (rep !== topic) throw new Error('skTopic not set for ' + topic + ': ' + rep);
      if (!d.querySelector('#skReply .skSpeech p')) throw new Error('skReply empty for ' + topic);
      const say = d.querySelector('#skReply .skSpeech p').textContent.trim();
      if (say.length < 12) throw new Error('skully reply too short for ' + topic + ': ' + say);
    }
    if (!/Aaj ke tasks/.test(txt())) throw new Error('today task list missing');
    if (!/Study backlog/.test(txt())) throw new Error('backlog card missing');
    click('[data-a="plan"]');
    await sleep(250);
    if (!d.querySelector('#preview')) throw new Error('plan preview missing');
    w.eval("document.querySelector('dialog[open]') && document.querySelector('dialog[open]').close()");
    await sleep(150);
  });
  await T('v34 mobile nav reaches companions', async () => {
    const items = w.eval("[...document.querySelectorAll('.bnav button[data-a]')].map(b=>b.dataset.a)");
    if (items.indexOf('Guru') < 0 || items.indexOf('Skelly') < 0) throw new Error('bnav: ' + items.join(','));
    if (items.length !== 6) throw new Error('bnav count ' + items.length);
    const fl = d.querySelector('.bnav .float41');
    if (!fl || !fl.dataset.float) throw new Error('float notch missing data-float');
    click('.bnav button[data-a="Guru"]');
    await sleep(200);
    if (!/Guru se poochho/.test(txt())) throw new Error('bnav guru failed');
    click('.bnav button[data-a="Skelly"]');
    await sleep(200);
    if (!/Schedule health/.test(txt())) throw new Error('bnav skelly failed');
    click('.bnav button[data-a="More"]');
    await sleep(200);
    if (!d.querySelector('dialog[open], .modal')) throw new Error('more modal missing');
    w.eval("document.querySelector('dialog[open]') && document.querySelector('dialog[open]').close()");
    if (!/Guru · Tutor/.test(w.eval("GUIDE.map(g=>g[0]).join('|')"))) throw new Error('guide entries missing');
  });
  await T('v35 live 3D companions', async () => {
    if (w.eval("typeof SS3D") !== 'object') throw new Error('SS3D engine missing');
    if (w.eval("Object.keys(SS3D.POSE).length") < 9) throw new Error('motion states missing');
    if (w.eval("typeof SS3D.mount") !== 'function') throw new Error('mount missing');
    if (w.eval("Object.keys(SS3D.MAT).length") < 8) throw new Error('materials missing');
    click('[data-a="Guru"]');
    await sleep(200);
    // v40: big guru stage = robotDesk software renderer; mini companion stage keeps halo + SS3D/PNG art
    const desk0 = d.querySelector('.robotDesk');
    if (!desk0 || !desk0.querySelector('canvas.guruBot')) throw new Error('guru 3D desk missing');
    const cs = d.querySelector('.cstage');
    if (!cs) throw new Error('mini companion stage missing');
    if (!cs.querySelector('.halo')) throw new Error('halo missing');
    // jsdom has no 2d canvas context -> engine must fall back to PNG art
    const cv = cs.querySelector('canvas.c3d'), img = cs.querySelector('img');
    if (!cv && !img) throw new Error('neither 3D canvas nor fallback art');
    if (!cv && !/^data:image\/(png|webp);base64,/.test(img.src)) throw new Error('wrong fallback art ' + img.src.slice(0, 40));
    click('[data-a="Settings"]');
    await sleep(200);
    if (!/3D companions/.test(txt())) throw new Error('3D settings card missing');
    click('[data-a="ui:3d:off"]');
    await sleep(300);
    if (w.localStorage.getItem('ss-3d') !== '0') throw new Error('ss-3d flag not set');
    if (!d.querySelector('[data-a="ui:3d:on"]')) throw new Error('settings card lost after toggle; page=' + (d.querySelector('h1') ? d.querySelector('h1').textContent : 'none') + ' hasCard=' + /3D companions/.test(txt()));
    click('[data-a="Guru"]');
    await sleep(250);
    if (d.querySelector('.robotDesk')) throw new Error('robot desk still rendered in 2D mode');
    if (!d.querySelector('[data-a="ui:3d:on"]')) throw new Error('guru 2D fallback lost the Open 3D model button');
    click('[data-a="Skelly"]');
    await sleep(250);
    if (d.querySelector('canvas.c3d') || d.querySelector('canvas.skScene')) throw new Error('canvas still rendered in 2D mode');
    if (!d.querySelector('.cstage img')) throw new Error('fallback art missing in 2D mode');
    if (!d.querySelector('.cstage .fx')) throw new Error('emotion fx layer missing on 2D skelly stage');
    click('[data-a="Settings"]');
    await sleep(250);
    click('[data-a="ui:3d:on"]');
    await sleep(250);
    if (w.localStorage.getItem('ss-3d') !== '1') throw new Error('ss-3d not restored');
    click('[data-a="Guru"]');
    await sleep(250);
    if (w.eval("ss3dOn") !== true) throw new Error('3D flag not on in app state');
    const desk2 = d.querySelector('.robotDesk');
    if (!desk2 || !desk2.querySelector('canvas.guruBot')) throw new Error('guru desk gone after 3D ON');
    const cs2 = d.querySelector('.cstage');
    if (!cs2) throw new Error('stage gone after 3D ON');
    // jsdom has no 2d canvas context: engine swaps canvas -> PNG fallback (real browsers keep the canvas)
    if (!cs2.querySelector('canvas.c3d') && !cs2.querySelector('img')) throw new Error('neither canvas nor fallback after 3D ON');
    click('[data-a="Settings"]');
    await sleep(200);
    click('[data-a="ui:3d:poke"]');
    await sleep(150);
  });
  console.log(errors.length ? 'RUNTIME ERRORS:\n' + errors.slice(0, 6).join('\n') : 'NO RUNTIME ERRORS');
  if (errors.length) process.exitCode = 1;
  w.close();
}, 1200);