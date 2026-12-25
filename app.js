const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(f, t, d, del = 0, v = 0.3) {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = t; o.frequency.setValueAtTime(f, audioCtx.currentTime + del);
    g.gain.setValueAtTime(v, audioCtx.currentTime + del);
    g.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + del + d);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(audioCtx.currentTime + del); o.stop(audioCtx.currentTime + del + d);
}

function playGoSound() {
    playTone(523.25, 'triangle', 0.15, 0);
    playTone(659.25, 'triangle', 0.15, 0.1);
    playTone(783.99, 'triangle', 0.15, 0.2);
    playTone(1046.50, 'sine', 0.5, 0.3);
}

function playBuzzSound() {
    playTone(440, 'sawtooth', 0.15, 0);
    playTone(880, 'sawtooth', 0.3, 0.1);
}

function playWrongSound() {
    playTone(220, 'sawtooth', 0.25, 0);
    playTone(150, 'sawtooth', 0.4, 0.2);
}

function playCorrectSound() {
    playTone(523.25, 'triangle', 0.12, 0, 0.35);    // Do
    playTone(659.25, 'triangle', 0.12, 0.08, 0.35); // Mi
    playTone(783.99, 'triangle', 0.12, 0.16, 0.35); // Sol
    playTone(1046.50, 'sine', 0.35, 0.24, 0.4);     // Do alto
}


const bgAudio = new Audio('sottofondo.mp3');
bgAudio.loop = true;

const winAudio = new Audio('vittoria.mp3');
winAudio.loop = false;

function startBgMusic(mode = "BOARD") {
    bgAudio.volume = (mode === "TENSION") ? 0.35 : 0.25;
    if (bgAudio.paused) {
        bgAudio.play().catch(() => {});
    }
}

function stopBgMusic() {
    bgAudio.pause();
    bgAudio.currentTime = 0;
}




let bestItalianVoice = null;

function loadBestVoice() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    const itVoices = voices.filter(v => v.lang.toLowerCase().includes('it'));
    
    // Cerca in ordine di qualità: Voci Naturali (Edge), Voci Google (Chrome), poi fallback
    bestItalianVoice = itVoices.find(v => v.name.includes('Natural')) ||
                       itVoices.find(v => v.name.includes('Google')) ||
                       itVoices.find(v => v.name.includes('Isabella') || v.name.includes('Diego') || v.name.includes('Elsa')) ||
                       itVoices[0] || null;
}

if ('speechSynthesis' in window) {
    loadBestVoice();
    window.speechSynthesis.onvoiceschanged = loadBestVoice;
}

function speakPromise(txt, rate = 1.0) {
    return new Promise(res => {
        if (!('speechSynthesis' in window)) { res(); return; }
        window.speechSynthesis.cancel();
        if (!bestItalianVoice) loadBestVoice();
        const u = new SpeechSynthesisUtterance(txt);
        u.lang = 'it-IT';
        if (bestItalianVoice) u.voice = bestItalianVoice;
        u.rate = rate;
        u.pitch = 1.02;
        u.onend = u.onerror = () => res();
        window.speechSynthesis.speak(u);
    });
}
function speakQuick(txt) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        if (!bestItalianVoice) loadBestVoice();
        const u = new SpeechSynthesisUtterance(txt);
        u.lang = 'it-IT';
        if (bestItalianVoice) u.voice = bestItalianVoice;
        u.rate = 1.1;
        u.pitch = 1.02;
        window.speechSynthesis.speak(u);
    }
}
function playWelcomeMessage() {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    // SCRIVI QUI IL TUO MESSAGGIO DI BENVENUTO:
    const testoBenvenuto = "Ciao, sono Stefano. Grazie a tutti per aver partecipato a questo bellissimo pranzo di natale. Grazie soprattutto a Sara per il suo impegno per rendere questo evento sempre speciale! e anche per altre cose che non sto qui a dirvi, ma per quello  magari la ringrazio domani! Vi ricordo che al primo classificato andra un prosciutto, ma poiche' il programma l'ho fatto io, sicuramente ho trovato il modo di non farvi vincere. Preparate i pulsanti, scaldate i riflessi e che vinca il migliore! ossia IO!";

    const voices = window.speechSynthesis.getVoices();
    const itVoices = voices.filter(v => v.lang.toLowerCase().includes('it'));

    // Cerca una voce maschile italiana (es. Diego su Edge, Cosimo su Windows, Luca, ecc.)
    const maleVoice = itVoices.find(v => v.name.includes('Diego') && v.name.includes('Natural')) ||
                      itVoices.find(v => v.name.includes('Diego') || v.name.includes('Cosimo') || v.name.includes('Luca') || v.name.includes('Giuseppe') || v.name.toLowerCase().includes('male')) ||
                      itVoices[0] || null;

    setTimeout(() => {
        const u = new SpeechSynthesisUtterance(testoBenvenuto);
        u.lang = 'it-IT';
        if (maleVoice) u.voice = maleVoice;
        u.rate = 0.98;
        u.pitch = 0.9; // Tono leggermente più profondo da presentatore
        window.speechSynthesis.speak(u);
    }, 60);
}


let recognition = null;
function initVoiceCommands() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (recognition) { try { recognition.stop(); } catch(e) {} }
    recognition = new SR();
    recognition.lang = 'it-IT';
    recognition.continuous = true;
    recognition.onresult = e => {
        const cmd = e.results[e.results.length - 1][0].transcript.trim().toLowerCase();
        const rBtn = document.getElementById('roll-btn');
        const mOpen = document.getElementById('quiz-modal').style.display === 'flex';
        if (!mOpen && !rBtn.disabled && (cmd.includes("prossima") || cmd.includes("domanda") || cmd.includes("lancia") || cmd.includes("dado") || cmd.includes("tira"))) {
            rBtn.click();
        }
        if (mOpen && buzzState === "READING" && (cmd.includes("salta") || cmd.includes("basta") || cmd.includes("countdown"))) {
            skipReading();
        }
    };
    recognition.onend = () => {
        if (document.getElementById('game-screen').style.display === 'grid' && !gameEnded) {
            try { recognition.start(); } catch(e) {}
        }
    };
    try { recognition.start(); } catch(e) {}
}

let buzzDevice = null, buzzState = "IDLE", buzzedPlayerIdx = -1;

 async function connectBuzzControllers() {
    const st = document.getElementById('usb-status');
    if (!("hid" in navigator)) {
        st.innerText = "Usa Chrome o Edge su PC per collegare i Buzz! PS2.";
        st.style.color = "#f87171";
        return;
    }
    try {
        const devs = await navigator.hid.requestDevice({ filters: new Array() });
        if (!devs.length) {
            st.innerText = "Nessun controller selezionato.";
            return;
        }
        buzzDevice = devs[0];
        if (!buzzDevice.opened) await buzzDevice.open();
        st.innerText = "CONNESSO: " + (buzzDevice.productName || "Buzz! PS2 Controller");
        st.style.color = "#4ade80";
        setBuzzLEDs(new Array(1, 1, 1, 1));
        setTimeout(() => setBuzzLEDs(new Array(0, 0, 0, 0)), 1000);
        buzzDevice.removeEventListener("inputreport", handleBuzzInput);
        buzzDevice.addEventListener("inputreport", handleBuzzInput);
    } catch (e) {
        st.innerText = "Errore: " + e.message;
        st.style.color = "#f87171";
    }
}

 async function setBuzzLEDs(s) {
    if (!buzzDevice || !buzzDevice.opened) return;
    try {
        await buzzDevice.sendReport(0x00, new Uint8Array(new Array(0, s[0]?255:0, s[1]?255:0, s[2]?255:0, s[3]?255:0, 0, 0)));
    } catch(e) {}
}

function handleBuzzInput(e) {
    if (gameEnded) return;
    const d = new Uint8Array(e.data.buffer);
    if (d.length < 5) return;
    const off = d.length >= 6 ? 1 : 0;
    const b2 = d[2 + off], b3 = d[3 + off], b4 = d[4 + off];
    const btns = new Array(
        { r:!!(b2&1), y:!!(b2&2), g:!!(b2&4), o:!!(b2&8), b:!!(b2&16) },
        { r:!!(b2&32), y:!!(b2&64), g:!!(b2&128), o:!!(b3&1), b:!!(b3&2) },
        { r:!!(b3&4), y:!!(b3&8), g:!!(b3&16), o:!!(b3&32), b:!!(b3&64) },
        { r:!!(b3&128), y:!!(b4&1), g:!!(b4&2), o:!!(b4&4), b:!!(b4&8) }
    );
    const mOpen = document.getElementById('quiz-modal').style.display === 'flex';
    const rBtn = document.getElementById('roll-btn');
    if (!mOpen && !rBtn.disabled && btns[0] && btns[0].r) {
        rBtn.click();
        return;
    }

    if (buzzState === "OPEN") {
        for (let i = 0; i < players.length; i++) {
            if (btns[players[i].origIdx] && btns[players[i].origIdx].r) {
                triggerBuzzIn(i);
                return;
            }
        }
    }
    if (buzzState === "LOCKED" && buzzedPlayerIdx !== -1) {
        const b = btns[players[buzzedPlayerIdx].origIdx];
        if (!b) return;
        const optBtns = document.querySelectorAll('.option-btn');
        const idx = b.b ? 0 : b.o ? 1 : b.g ? 2 : b.y ? 3 : -1;
        if (idx !== -1 && optBtns[idx] && !optBtns[idx].disabled) optBtns[idx].click();
    }
}

const ALL_CATEGORIES = new Array(
    {id:0,otdb:23,name:"Storia",color:"#eab308",icon:"ST"},
    {id:1,otdb:17,name:"Scienza e Natura",color:"#22c55e",icon:"SC"},
    {id:2,otdb:22,name:"Geografia",color:"#3b82f6",icon:"GE"},
    {id:3,otdb:25,name:"Arte e Cultura",color:"#a855f7",icon:"AR"},
    {id:4,otdb:11,name:"Cinema e TV",color:"#ec4899",icon:"CI"},
    {id:5,otdb:21,name:"Sport",color:"#f97316",icon:"SP"},
    {id:6,otdb:12,name:"Musica",color:"#06b6d4",icon:"MU"},
    {id:7,otdb:15,name:"Videogiochi",color:"#6366f1",icon:"VG"}
);

const FALLBACK_QUESTIONS = new Array(
    {cat:0,q:"In che anno è caduto il Muro di Berlino?",opts:new Array("1987","1989","1991","1985"),a:1},
    {cat:0,q:"Chi fu il primo imperatore romano?",opts:new Array("Giulio Cesare","Nerone","Augusto","Traiano"),a:2},
    {cat:1,q:"Qual è il simbolo chimico dell'Oro?",opts:new Array("Ag","Fe","Au","Or"),a:2},
    {cat:1,q:"Qual è il pianeta più grande del Sistema Solare?",opts:new Array("Saturno","Giove","Nettuno","Urano"),a:1},
    {cat:2,q:"Qual è la capitale dell'Australia?",opts:new Array("Sydney","Melbourne","Canberra","Perth"),a:2},
    {cat:2,q:"Qual è il fiume più lungo del mondo?",opts:new Array("Nilo","Rio delle Amazzoni","Mississippi","Yangtze"),a:0},
    {cat:3,q:"Chi ha dipinto La notte stellata?",opts:new Array("Monet","Picasso","Van Gogh","Dalí"),a:2},
    {cat:3,q:"Dove si trova il museo del Louvre?",opts:new Array("Londra","Madrid","Parigi","Roma"),a:2},
    {cat:4,q:"Chi ha diretto il film Titanic del 1997?",opts:new Array("Steven Spielberg","James Cameron","Christopher Nolan","Martin Scorsese"),a:1},
    {cat:4,q:"Chi interpreta Iron Man nel Marvel Cinematic Universe?",opts:new Array("Chris Evans","Robert Downey Jr.","Mark Ruffalo","Chris Hemsworth"),a:1},
    {cat:5,q:"Quanti giocatori ci sono in campo per squadra nella pallavolo?",opts:new Array("5","6","7","11"),a:1},
    {cat:5,q:"Chi ha vinto più Palloni d'Oro nella storia del calcio?",opts:new Array("Cristiano Ronaldo","Pelé","Lionel Messi","Maradona"),a:2},
    {cat:6,q:"Chi era il cantante principale dei Queen?",opts:new Array("David Bowie","Freddie Mercury","Elton John","George Michael"),a:1},
    {cat:6,q:"Quante corde ha una chitarra classica standard?",opts:new Array("4","5","6","7"),a:2},
    {cat:7,q:"Qual è il videogioco più venduto di tutti i tempi?",opts:new Array("Tetris","Grand Theft Auto V","Minecraft","Fortnite"),a:2},
    {cat:7,q:"Quale azienda produce le console PlayStation?",opts:new Array("Nintendo","Microsoft","Sony","Sega"),a:2}
);

const PAWN_COLORS = new Array("#ef4444","#38bdf8","#10b981","#f59e0b");
const TARGET_SCORE = 15, TOTAL_TILES = 24;
let CATEGORIES = new Array(), onlinePool = {}, players = new Array(), currentPlayerIdx = 0;
let timerInterval, countdownInterval, currentQuizData = {}, readingAborted = false, gameEnded = false;

window.addEventListener('DOMContentLoaded', () => {
    const bindClick = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
    };

    bindClick('btn-usb', connectBuzzControllers);
    bindClick('start-btn', startGame);
    bindClick('btn-welcome', playWelcomeMessage);
    bindClick('btn-end', endGameNow);
    bindClick('roll-btn', rollDice);
    bindClick('skip-read-btn', skipReading);
    bindClick('btn-reload', resetGame);

    const c = document.getElementById('category-selector');
    if (!c) return;
    ALL_CATEGORIES.forEach((cat, i) => {
        const lbl = document.createElement('label');
        lbl.className = 'cat-label';
        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.className = 'cat-checkbox';
        chk.value = cat.id;
if (i < 6) chk.checked = true;

const sp = document.createElement('span');
sp.innerText = cat.name;
lbl.appendChild(chk);
lbl.appendChild(sp);
c.appendChild(lbl);
});
});
let otdbToken = "";
async function fetchOnlineQuestions(cats, diff) {
    if (!otdbToken) {
        try {
            const tU = new URL("https://opentdb.com");
            tU.pathname = "/api_token.php";
            tU.searchParams.set("command", "request");
            const tR = await fetch(tU.toString());
            const tD = await tR.json();
            if (tD.response_code === 0) otdbToken = tD.token;
        } catch(e) {}
    }
    for (const cat of cats) {
        try {
            const u = new URL("https://opentdb.com");
            u.pathname = "/api.php";
            u.searchParams.set("amount", "15");
            u.searchParams.set("category", String(cat.otdb));
            u.searchParams.set("type", "multiple");
            if (diff) u.searchParams.set("difficulty", diff);
            if (otdbToken) u.searchParams.set("token", otdbToken);
            const res = await fetch(u.toString());
            const data = await res.json();
            if (data.response_code === 0) onlinePool[cat.id] = data.results;
        } catch(e) {}
    }
}

function decodeHTML(h) {
    const t = document.createElement("textarea");
    t.innerHTML = h;
    return t.value;
}

async function translateToItalian(txt) {
    try {
        const u = new URL("https://googleapis.com");
        u.pathname = "/translate_a/single";
        u.searchParams.set("client", "gtx");
        u.searchParams.set("sl", "en");
        u.searchParams.set("tl", "it");
        u.searchParams.set("dt", "t");
        u.searchParams.set("q", txt);
        const res = await fetch(u.toString());
        const data = await res.json();
        return data.at(0).map(i => i.at(0)).join('');
    } catch(e) { return txt; }
}

async function startGame() {
    const sel = Array.from(document.querySelectorAll('.cat-checkbox:checked'));
    if (sel.length < 1) { alert("Seleziona almeno 1 categoria!"); return; }
    CATEGORIES = sel.map(cb => ALL_CATEGORIES.find(c => c.id === parseInt(cb.value)));
    if (audioCtx.state === 'suspended') audioCtx.resume();
    players = new Array();
    for (let i = 0; i < 4; i++) {
        const n = document.getElementById('p' + i).value.trim();
        if (n) players.push({ name: n, origIdx: i, color: PAWN_COLORS[i], pos: 0, score: 0, wedges: new Array(CATEGORIES.length).fill(false) });
    }

    if (players.length < 2) { alert("Inserisci almeno 2 giocatori!"); return; }
    const sBtn = document.getElementById('start-btn');
    sBtn.disabled = true;
    document.getElementById('setup-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'grid';
    buildBoard();
    updateTurnUI();
    startBgMusic("BOARD");
    initVoiceCommands();
}

function buildBoard() {
    const b = document.getElementById('board');
    b.querySelectorAll('.tile:not(.center), .pawn').forEach(el => el.remove());
    const r = b.offsetWidth / 2 - 28, c = b.offsetWidth / 2;
    for (let i = 0; i < TOTAL_TILES; i++) {
         const ang = (i / TOTAL_TILES) * 2 * Math.PI - Math.PI / 2, catIdx = i % CATEGORIES.length, isHQ = i % 4 === 0;
        const t = document.createElement('div');
        t.className = 'tile' + (isHQ ? ' hq' : '');
        t.style.left = (c + r * Math.cos(ang)) + 'px';
        t.style.top = (c + r * Math.sin(ang)) + 'px';
        t.style.backgroundColor = CATEGORIES[catIdx].color;
        t.innerHTML = isHQ ? "★" : CATEGORIES[catIdx].icon;
        t.dataset.cat = catIdx;
        t.dataset.hq = isHQ;
        t.id = 'tile-' + i;
        b.appendChild(t);
    }
    players.forEach((p, idx) => {
        const pw = document.createElement('div');
        pw.className = 'pawn';
        pw.id = 'pawn-' + idx;
        pw.style.backgroundColor = p.color;
        b.appendChild(pw);
    });
    updatePawnsPosition();
}

function updatePawnsPosition() {
    players.forEach((p, idx) => {
        const t = document.getElementById('tile-' + p.pos), pw = document.getElementById('pawn-' + idx), off = (idx - 1.5) * 5;
        pw.style.left = 'calc(' + t.style.left + ' - 8px + ' + off + 'px)';
        pw.style.top = 'calc(' + t.style.top + ' - 8px + ' + off + 'px)';
    });
}

function renderPlayers() {
    const l = document.getElementById('players-list');
    l.innerHTML = '';
    players.forEach((p, idx) => {
        const wHTML = p.wedges.map((h, wI) => '<div class="wedge" style="' + (h ? 'background:' + CATEGORIES[wI].color + ';border-color:#fff' : '') + '"></div>').join('');
        l.innerHTML += '<div class="player-card ' + (idx === currentPlayerIdx ? 'active' : '') + '"><div class="player-header"><span style="color:' + p.color + '">● ' + p.name + '</span><span class="score-badge">' + p.score + ' / ' + TARGET_SCORE + ' pt</span></div><div class="wedges">' + wHTML + '<span style="margin-left:auto;font-size:.85rem;color:#94a3b8">' + p.wedges.filter(Boolean).length + '/' + CATEGORIES.length + ' ★</span></div></div>';

    });
}

function updateTurnUI() {
    if (gameEnded) return;
    const p = players[currentPlayerIdx], allW = p.wedges.every(Boolean);
    document.getElementById('status-msg').innerHTML = allW ? '<b>' + p.name + '</b> lancia per la SFIDA FINALE!' : 'Tocca a <b style="color:' + p.color + '">' + p.name + '</b>! Lancia il dado.';
    document.getElementById('roll-btn').disabled = false;
    const leds = new Array(0, 0, 0, 0);
    leds[p.origIdx] = 1;
    setBuzzLEDs(leds);
    renderPlayers();
}

function rollDice() {
    document.getElementById('roll-btn').disabled = true;
    setBuzzLEDs(new Array(0, 0, 0, 0));
    const db = document.getElementById('dice-display');
    let r = 0;
    const anim = setInterval(() => {
        const rand = Math.floor(Math.random() * 6) + 1;
        db.innerText = rand;
        r++;
        if (r > 10) { clearInterval(anim); movePlayer(rand); }
    }, 60);
}

function movePlayer(steps) {
    const p = players[currentPlayerIdx];
    if (p.wedges.every(Boolean)) { openQuestion(Math.floor(Math.random() * CATEGORIES.length), true, true); return; }
    p.pos = (p.pos + steps) % TOTAL_TILES;
    updatePawnsPosition();
    const t = document.getElementById('tile-' + p.pos);
    setTimeout(() => openQuestion(parseInt(t.dataset.cat), t.dataset.hq === "true", false), 500);
}

let domandeUsate = JSON.parse(localStorage.getItem('buzz_usate') || '[]');

async function openQuestion(catIdx, isHQ, isFinal) {
    const cat = CATEGORIES[catIdx];
    document.getElementById('quiz-header').style.backgroundColor = cat.color;
    document.getElementById('quiz-category').innerText = isFinal ? "DOMANDA FINALE" : (isHQ ? "ANELLO: " + cat.name : cat.name);
    document.getElementById('options-grid').innerHTML = '';
    document.getElementById('skip-read-btn').style.display = 'none';
    const b = document.getElementById('buzz-banner');
    b.className = "buzz-banner buzz-reading";
    b.innerText = "PREPARAZIONE DOMANDA...";
    document.getElementById('quiz-modal').style.display = 'flex';
    startBgMusic("TENSION");

    const diffScelta = document.getElementById('difficulty-select').value;
    const sorgente = (typeof ARCHIVIO_DOMANDE !== 'undefined') ? ARCHIVIO_DOMANDE : FALLBACK_QUESTIONS;

    let disponibili = sorgente
        .map((q, index) => ({ ...q, diff: q.diff || 'medium', uid: index }))
        .filter(q => q.cat === cat.id && (!diffScelta || q.diff === diffScelta) && !domandeUsate.includes(q.uid));

    if (disponibili.length === 0) {
        disponibili = sorgente
            .map((q, index) => ({ ...q, diff: q.diff || 'medium', uid: index }))
            .filter(q => q.cat === cat.id && !domandeUsate.includes(q.uid));
    }

    if (disponibili.length === 0) {
        const idsCategoria = sorgente.map((q, idx) => q.cat === cat.id ? idx : -1).filter(i => i !== -1);
        domandeUsate = domandeUsate.filter(id => !idsCategoria.includes(id));
        disponibili = sorgente.map((q, index) => ({ ...q, diff: q.diff || 'medium', uid: index })).filter(q => q.cat === cat.id);
    }

    const scelta = disponibili[Math.floor(Math.random() * disponibili.length)];
    domandeUsate.push(scelta.uid);
    localStorage.setItem('buzz_usate', JSON.stringify(domandeUsate));

    const rispostaEsatta = scelta.opts[scelta.a];
    const opzioniMescolate = [...scelta.opts].sort(() => Math.random() - 0.5);
    const cIdx = opzioniMescolate.indexOf(rispostaEsatta);

    currentQuizData = { catIdx, isHQ, isFinal, correctIdx: cIdx };
    document.getElementById('question-text').innerText = scelta.q;

    const g = document.getElementById('options-grid');
    g.innerHTML = '';
    const cNames = ["Blu", "Arancione", "Verde", "Giallo"];
    opzioniMescolate.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn disabled-opts';
        btn.innerHTML = '<span class="buzz-dot dot-' + idx + '"></span> <span>' + opt + '</span>';
        btn.onclick = () => checkAnswer(idx, btn);
        g.appendChild(btn);
    });

    readQuestionAndOptions(scelta.q, opzioniMescolate, cNames);
}


async function readQuestionAndOptions(q, opts, cNames) {
    buzzState = "READING";
    readingAborted = false;
    const b = document.getElementById('buzz-banner');
    b.className = "buzz-banner buzz-reading";
    b.innerText = "ASCOLTA LA DOMANDA...";
    document.getElementById('skip-read-btn').style.display = 'inline-block';

    await speakPromise(q, 1.05);

    if (!readingAborted && !gameEnded) {
        document.getElementById('skip-read-btn').style.display = 'none';
        startPreBuzzCountdown();
    }
}


function skipReading() {
    if (buzzState === "READING") {
        readingAborted = true;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        document.getElementById('skip-read-btn').style.display = 'none';
        startPreBuzzCountdown();
    }
}

async function startPreBuzzCountdown() {
    buzzState = "COUNTDOWN";
    buzzedPlayerIdx = -1;
    setBuzzLEDs(new Array(0, 0, 0, 0));
    const b = document.getElementById('buzz-banner');
    b.className = "buzz-banner buzz-wait";

    for (let t = 3; t > 0; t--) {
        if (gameEnded || buzzState !== "COUNTDOWN") return;
        b.innerText = "PRONTI A PRENOTARVI... (" + t + ")";
        playTone(300, 'sine', 0.1);
        await speakPromise(String(t), 1.15);
        await new Promise(r => setTimeout(r, 250));
    }

    if (!gameEnded && buzzState === "COUNTDOWN") {
        openBuzzers();
    }
}

let buzzOpenTimer = null;

function openBuzzers() {
    buzzState = "OPEN";
    playGoSound();
    speakQuick("Via!");
    const b = document.getElementById('buzz-banner');
    b.className = "buzz-banner buzz-ready";

    let prepTime = 6;
    b.innerText = "VIA! PRENOTATEVI! (" + prepTime + "s)";
    b.onclick = () => {
        if (buzzState === "OPEN") {
            clearInterval(buzzOpenTimer);
            triggerBuzzIn(currentPlayerIdx);
        }
    };

    const tt = document.getElementById('quiz-timer'), tb = document.getElementById('timer-bar');
    tt.innerText = prepTime + "s";
    tb.style.width = '100%';

    clearInterval(buzzOpenTimer);
    buzzOpenTimer = setInterval(() => {
        if (buzzState !== "OPEN" || gameEnded) {
            clearInterval(buzzOpenTimer);
            return;
        }
        prepTime--;
        tt.innerText = prepTime + "s";
        tb.style.width = ((prepTime / 6) * 100) + "%";
        b.innerText = "VIA! PRENOTATEVI! (" + prepTime + "s)";

        if (prepTime <= 0) {
            clearInterval(buzzOpenTimer);
            const randomIdx = Math.floor(Math.random() * players.length);
            triggerBuzzIn(randomIdx, true);
        }
    }, 1000);
}

function triggerBuzzIn(pIdx, forced = false) {
    if (buzzState !== "OPEN") return;
    clearInterval(buzzOpenTimer);
    buzzState = "LOCKED";
    buzzedPlayerIdx = pIdx;
    playBuzzSound();

    const p = players[pIdx], leds = new Array(0, 0, 0, 0);


    leds[p.origIdx] = 1;
    setBuzzLEDs(leds);

    const b = document.getElementById('buzz-banner');
    b.className = "buzz-banner buzz-locked";
    b.style.backgroundColor = p.color;

    if (forced) {
        b.innerText = "TEMPO SCADUTO! TOCCA A: " + p.name.toUpperCase() + "!";
        speakQuick("Tempo scaduto! Risponde " + p.name);
    } else {
        b.innerText = "RISPONDE: " + p.name.toUpperCase() + "!";
        speakQuick(p.name);
    }

    document.querySelectorAll('.option-btn').forEach(btn => btn.classList.remove('disabled-opts'));
    startAnswerTimer();
}

function startAnswerTimer() {
    let t = 10;
    const tt = document.getElementById('quiz-timer'), tb = document.getElementById('timer-bar');
    tt.innerText = t + "s";
    tb.style.width = '100%';
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        t--;
        tt.innerText = t + "s";
        tb.style.width = ((t / 10) * 100) + "%";
        if (t <= 0) {
            clearInterval(timerInterval);
            checkAnswer(-1, null);
        }
    }, 1000);
}


function checkAnswer(selIdx, btn) {
    if (buzzState !== "LOCKED" && selIdx !== -1) return;
    buzzState = "IDLE";
    clearInterval(timerInterval);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setBuzzLEDs(new Array(0, 0, 0, 0));
    const { catIdx, isHQ, isFinal, correctIdx } = currentQuizData, btns = document.querySelectorAll('.option-btn');
    btns.forEach(b => b.disabled = true);
        const ok = selIdx === correctIdx;
    if (btn) btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) {
        playCorrectSound();
    } else {
        playWrongSound();
        if (btns[correctIdx]) btns[correctIdx].classList.add('correct');
    }

    setTimeout(() => {
        document.getElementById('quiz-modal').style.display = 'none';
        startBgMusic("BOARD");
        if (buzzedPlayerIdx === -1) {
            currentPlayerIdx = (currentPlayerIdx + 1) % players.length;
            updateTurnUI();
            return;
        }
        const resp = players[buzzedPlayerIdx];
        if (ok) {
            resp.score += 1;
            renderPlayers();
            if (resp.score >= TARGET_SCORE || isFinal) { declareWinner(resp); return; }
            currentPlayerIdx = buzzedPlayerIdx;
            if (isHQ && !resp.wedges[catIdx]) {
                resp.wedges[catIdx] = true;
                document.getElementById('status-msg').innerHTML = '<b>' + resp.name + '</b> (+1 pt) conquista l anello ' + CATEGORIES[catIdx].name + '!';
                speakQuick("Esatto! Più un punto e anello conquistato per " + resp.name);
            } else {
                document.getElementById('status-msg').innerHTML = 'Esatto! <b>' + resp.name + '</b> (+1 pt) conquista il turno e tira il dado!';
                speakQuick("Esatto! Più un punto per " + resp.name);
            }
            renderPlayers();
            document.getElementById('roll-btn').disabled = false;
            const leds = new Array(0, 0, 0, 0);
            leds[resp.origIdx] = 1;
            setBuzzLEDs(leds);
        } else {
            resp.score -= 2;
            speakQuick("Sbagliato! Meno due punti per " + resp.name);
            renderPlayers();
            currentPlayerIdx = (currentPlayerIdx + 1) % players.length;
            setTimeout(updateTurnUI, 800);
        }
    }, 2000);
}

function endGameNow() {
    if (!players || !players.length) return;
    const s = [...players].sort((a, b) => b.score !== a.score ? b.score - a.score : b.wedges.filter(Boolean).length - a.wedges.filter(Boolean).length);
    declareWinner(s[0], s);
}
function endGameNow() {
    if (!players || !players.length) return;
    const s = [...players].sort((a, b) => b.score !== a.score ? b.score - a.score : b.wedges.filter(Boolean).length - a.wedges.filter(Boolean).length);
    declareWinner(s[0], s);
}

// <--- INCOLLA QUI IL BLOCCO DEI FUOCHI D'ARTIFICIO --->
let fireworksReq = null;

function startFireworks() {
    const canvas = document.getElementById('fireworks-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles = [];
    const colors = ['#eab308', '#38bdf8', '#ef4444', '#22c55e', '#a855f7', '#ec4899', '#ffffff'];

    function createBurst() {
        const x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
        const y = Math.random() * canvas.height * 0.45 + canvas.height * 0.1;
        const color = colors[Math.floor(Math.random() * colors.length)];
        for (let i = 0; i < 45; i++) {
            const angle = (Math.PI * 2 * i) / 45 + (Math.random() - 0.5) * 0.2;
            const speed = Math.random() * 5 + 2;
            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 1,
                color: color,
                size: Math.random() * 3 + 1.5
            });
        }
    }

    createBurst();
    let frame = 0;

    function animate() {
        if (!gameEnded) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (frame % 35 === 0) createBurst();
        frame++;

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.06;
            p.alpha -= 0.015;

            if (p.alpha <= 0) {
                particles.splice(i, 1);
            } else {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.globalAlpha = 1;
        fireworksReq = requestAnimationFrame(animate);
    }

    if (fireworksReq) cancelAnimationFrame(fireworksReq);
    animate();
}

function stopFireworks() {
    if (fireworksReq) {
        cancelAnimationFrame(fireworksReq);
        fireworksReq = null;
    }
    const canvas = document.getElementById('fireworks-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

async function declareWinner(w, sList = null) {
    stopBgMusic();
    clearInterval(buzzOpenTimer);
    gameEnded = true;
    clearInterval(timerInterval);
    clearInterval(countdownInterval);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (recognition) { try { recognition.stop(); } catch(e) {} }

    const qModal = document.getElementById('quiz-modal');
    const vModal = document.getElementById('victory-modal');
    if (qModal) qModal.style.display = 'none';
    if (vModal) vModal.style.display = 'flex';

    const rank = sList || [...players].sort((a, b) => b.score - a.score);
    document.getElementById('winner-name').innerText = w.name.toUpperCase() + " VINCE!";
    document.getElementById('winner-subtitle').innerText = "Campione con " + w.score + " punti e " + w.wedges.filter(Boolean).length + " anelli!";
    document.getElementById('podium-list').innerHTML = rank.map((p, i) => '<div class="podium-row ' + (i === 0 ? 'first' : '') + '"><span>' + (i + 1) + '° <span style="color:' + p.color + '">' + p.name + '</span></span><span>' + p.score + ' pt (' + p.wedges.filter(Boolean).length + ' ★)</span></div>').join('');

    // Avvia i fuochi d'artificio (forzando pointer-events: none per non bloccare i clic)
    const fw = document.getElementById('fireworks-canvas');
    if (fw) {
        fw.style.pointerEvents = 'none';
        fw.style.zIndex = '201';
    }
    if (typeof startFireworks === 'function') startFireworks();

    let fc = 0;
    const lp = setInterval(() => {
        const st = fc % 2 === 0 ? 1 : 0;
        setBuzzLEDs([st, 1 - st, st, 1 - st]);
        fc++;
        if (fc > 16) { clearInterval(lp); setBuzzLEDs([0, 0, 0, 0]); }
    }, 300);

    // Prima la voce annuncia il vincitore
    await speakPromise("Partita terminata! Il vincitore è " + w.name + " con " + w.score + " punti! Complimenti!", 1.05);

    // Poi parte la musica della vittoria a volume basso
    if (gameEnded && typeof winAudio !== 'undefined') {
        winAudio.volume = 0.25;
        winAudio.currentTime = 0;
        winAudio.play().catch(() => {});
    }
}



function resetGame() {
    if (typeof stopFireworks === 'function') stopFireworks();
    if (typeof stopBgMusic === 'function') stopBgMusic();
    if (typeof winAudio !== 'undefined') {
        winAudio.pause();
        winAudio.currentTime = 0;
    }
    clearInterval(buzzOpenTimer);
    clearInterval(timerInterval);
    clearInterval(countdownInterval);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (recognition) { try { recognition.stop(); } catch (e) {} }

    gameEnded = false;
    buzzState = "IDLE";
    buzzedPlayerIdx = -1;
    currentPlayerIdx = 0;
    players = [];
    setBuzzLEDs([0, 0, 0, 0]);

    const board = document.getElementById('board');
    if (board) board.querySelectorAll('.tile:not(.center), .pawn').forEach(el => el.remove());

    const sBtn = document.getElementById('start-btn');
    if (sBtn) {
        sBtn.disabled = false;
        sBtn.innerText = "INIZIA PARTITA";
    }

    document.getElementById('victory-modal').style.display = 'none';
    document.getElementById('quiz-modal').style.display = 'none';
    document.getElementById('game-screen').style.display = 'none';
    document.getElementById('setup-screen').style.display = 'block';
}
