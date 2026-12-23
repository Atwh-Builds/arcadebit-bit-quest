// BIT:QUEST logic tests: run the game's TypeScript in Node with small fakes.
// Usage: node tests/logic.test.js <game dir> <path to pxt-core/built/web/typescript.js>
// Checks: word wrap, save packing, unlock rules, level table, every text fits
// on screen in English and Bahasa Melayu, activities draw inside the screen,
// survive random button mashing, and give 3 stars to a perfect player.
const fs = require("fs"), path = require("path"), vm = require("vm")
const root = process.argv[2] || "."
const ts = require(path.resolve(process.argv[3] || "node_modules/pxt-core/built/web/typescript.js"))
let fails = 0, oks = 0
function check(c, m) { if (!c) { fails++; console.log("FAIL: " + m) } else oks++ }

// ---------- fakes ----------
let now = 0
let pressA = false, pressB = false
const printed = []      // problems found while drawing
const font8 = { charWidth: 6, charHeight: 8 }
class FakeImage {
    constructor(w, h) { this.width = w; this.height = h }
    print(s, x, y, col, font) {
        const f = font || font8
        if (x < 0 || y < 0 || x + s.length * f.charWidth > 160 || y + f.charHeight > 128)
            printed.push(`"${s}" at ${x},${y} (w ${s.length * f.charWidth})`)
    }
    setPixel(x, y) { if (x < 0 || x >= 160 || y < 0 || y >= 128) printed.push(`pixel ${x},${y}`) }
    fill() { } fillRect() { } drawRect() { } drawLine() { } fillCircle() { } drawCircle() { }
    drawImage() { } drawTransparentImage() { }
    clone() { return new FakeImage(this.width, this.height) }
    replace() { }
    doubled() { return new FakeImage(this.width * 2, this.height * 2) }
}
const settingsStore = {}
const ctx = {
    console,
    Math: Object.create(Math),
    game: { runtime: () => now },
    control: { deviceDalVersion: () => "sim", runInParallel: () => { } },
    settings: {
        exists: k => k in settingsStore, readNumber: k => settingsStore[k],
        writeNumber: (k, v) => { settingsStore[k] = v }, remove: k => { delete settingsStore[k] }
    },
    controller: { A: { isPressed: () => pressA }, B: { isPressed: () => pressB } },
    image: {
        font8, create: (w, h) => new FakeImage(w, h),
        scaledFont: (f, s) => ({ charWidth: f.charWidth * s, charHeight: f.charHeight * s })
    },
    img: () => new FakeImage(16, 16),
    sfx: new Proxy({}, { get: () => () => { } }),
    ledmatrix: { start() { }, setRow() { } },
}
ctx.Math.idiv = (a, b) => (a / b) | 0
ctx.Math.randomRange = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
vm.createContext(ctx)

const FILES = ["leds.ts", "art.ts", "txt.ts", "save.ts", "levels.ts", "ui.ts", "act.ts", "act_buttons.ts"]
for (const f of FILES)
    vm.runInContext(ts.transpile(fs.readFileSync(path.join(root, f), "utf8"), { target: ts.ScriptTarget.ES2017 }), ctx, { filename: f })
const run = s => vm.runInContext(s, ctx)
const { txt, save, levels, act, ui } = ctx
const LANGS = [["EN", 0], ["MS", 1]]

// ---------- word wrap ----------
{
    check(JSON.stringify(txt.wrap("hello world", 5)) == '["hello","world"]', "wrap splits at spaces")
    check(JSON.stringify(txt.wrap("a\n\nb", 10)) == '["a","","b"]', "wrap keeps blank lines")
    check(JSON.stringify(txt.wrap("abcdefghij", 4)) == '["abcd","efgh","ij"]', "wrap cuts long words")
    for (let k = 0; k < 2000; k++) {
        const words = []
        for (let i = 0; i < 1 + Math.floor(Math.random() * 20); i++)
            words.push("x".repeat(1 + Math.floor(Math.random() * 12)))
        const s = words.join(" "), max = 5 + Math.floor(Math.random() * 25)
        const lines = txt.wrap(s, max)
        if (!lines.every(l => l.length <= max)) { check(false, "wrap line too long: " + s + " / " + max); break }
        if (lines.join("").replace(/ /g, "") != s.replace(/ /g, "")) { check(false, "wrap lost text: " + s); break }
    }
    check(true, "wrap random cases")
}

// ---------- save packing and unlock rules ----------
{
    check(save.NLEVELS == levels.N, "save.NLEVELS matches levels.N")
    check(save.NPARTS * save.PER_PART >= levels.N, "enough packed parts for every level")
    for (let k = 0; k < 3000; k++) {
        const st = []
        for (let i = 0; i < levels.N; i++) st.push(Math.floor(Math.random() * 4))
        const back = save.emptyStars()
        for (let p = 0; p < save.NPARTS; p++) {
            const v = save.pack(st, p)
            if (v < 0 || v >= 2 ** 24) { check(false, "packed value out of 24 bits: " + v); break }
            save.unpack(v, p, back)
        }
        if (JSON.stringify(back) != JSON.stringify(st)) { check(false, "pack/unpack round trip"); break }
    }
    check(true, "pack/unpack random round trips")
    const st = save.emptyStars()
    check(save.unlocked(st, 0, false) && !save.unlocked(st, 1, false), "only level 1 open at start")
    st[0] = 1
    check(save.unlocked(st, 1, false) && !save.unlocked(st, 2, false), "a star opens the next level")
    check(save.unlocked(save.emptyStars(), 20, true), "teacher mode opens everything")
    check(save.nextLevel(st) == 1, "next level is the first without stars")
    // real storage round trip
    save.create(1, 4)
    save.record(13, 2); save.record(13, 1); save.record(31, 3)
    const again = save.loadStars(1)
    check(again[13] == 2 && again[31] == 3 && save.colour(1) == 4 && save.used(1), "stars and colour saved in settings, best kept")
    save.erase(1)
    check(!save.used(1) && Object.keys(settingsStore).filter(k => k.startsWith("bq1")).length == 0, "erase removes every key of the slot")
}

// ---------- level table ----------
{
    check(levels.KIND.length == levels.N && levels.P1.length == levels.N && levels.P2.length == levels.N, "level arrays have N entries")
    check(levels.WORLD_START.length == levels.NWORLDS + 1 && levels.WORLD_START[levels.NWORLDS] == levels.N, "WORLD_START covers all levels")
    for (let L = 0; L < levels.N; L++) {
        const w = levels.worldOf(L)
        if (!(L >= levels.WORLD_START[w] && L < levels.WORLD_START[w + 1])) check(false, "worldOf " + L)
    }
    for (let w = 0; w < levels.NWORLDS; w++) {
        const n = levels.WORLD_START[w + 1] - levels.WORLD_START[w]
        check(n >= 3 && n <= 5, `world ${w + 1} has 3-5 levels (fits the level screen)`)
    }
}

// ---------- every text fits, in both languages ----------
for (const [ln, code] of LANGS) {
    txt.lang = code
    for (let w = 0; w < levels.NWORLDS; w++) {
        const s = levels.worldName(w)
        check(s.length <= 17, `${ln} world name fits the list: "${s}"`)
    }
    for (let L = 0; L < levels.N; L++) {
        const name = levels.name(L)
        check(name.length <= 20, `${ln} level ${L + 1} name fits the header: "${name}"`)
        const pages = levels.lesson(L)
        check(pages.length >= 1 && pages.length <= 4, `${ln} level ${L + 1} has 1-4 lesson pages`)
        for (const p of pages) {
            const pic = p.charAt(0) == "@"
            const body = pic ? p.substr(3) : p
            const lines = txt.wrap(body, ui.CHARS)
            check(lines.length <= (pic ? 5 : 8), `${ln} level ${L + 1} lesson page fits (${lines.length} lines${pic ? ", with picture" : ""}): "${body.slice(0, 40)}..."`)
        }
        const q = levels.quiz(L)
        check(q.length == 4, `${ln} level ${L + 1} quiz has a question and 3 answers`)
        check(txt.wrap(q[0], 25).length <= 4, `${ln} level ${L + 1} quiz question fits: "${q[0]}"`)
        for (let i = 1; i < 4; i++) check(q[i].length <= 22, `${ln} level ${L + 1} quiz answer fits: "${q[i]}"`)
        check(new Set(q.slice(1)).size == 3, `${ln} level ${L + 1} quiz answers are different`)
    }
}

// ---------- activities: drawing, mashing, perfect play ----------
function advance(a, ms) {
    for (let t = 0; t < ms; t += 20) { now += 20; a.update(now, 20) }
}
function drawCheck(a, label) {
    printed.length = 0
    a.draw(new FakeImage(160, 128))
    if (printed.length) check(false, `${label}: text off screen: ${printed.slice(0, 3).join("; ")}`)
}
function solve(a) {
    const k = levels.KIND[a.level]
    for (let step = 0; step < 400 && !a.done; step++) {
        if (k == levels.K_PRESS) {
            advance(a, 900)                    // let any feedback end
            if (a.prompt == 3) { pressA = true; a.button(act.BTN_A); pressA = false; a.button(act.BTN_B) }
            else a.button(a.prompt == 1 ? act.BTN_A : act.BTN_B)
            advance(a, 300)
        } else if (k == levels.K_REACT) {
            let guard = 0
            while (a.state != 1 && guard++ < 400) advance(a, 20)
            advance(a, 300)
            a.button(act.BTN_A)
            advance(a, 1500)
        } else if (k == levels.K_COUNT) {
            advance(a, 1500)
            while (a.count > 0) a.button(act.BTN_DOWN)
            for (let i = 0; i < a.target; i++) a.button(act.BTN_A)
            a.button(act.BTN_B)
        } else if (k == levels.K_HOLD) {
            advance(a, 1500)
            a.button(act.BTN_A)
            advance(a, a.wantHold ? 1100 : 100)
            a.button(act.BTN_A_UP)
        }
    }
}
const BUTTONS = [1, 2, 3, 4, 5, 6, 8, 9]
for (let L = 0; L < levels.N; L++) {
    if (!levels.ready(L)) continue
    for (const [ln, code] of LANGS) {
        txt.lang = code
        // perfect play -> 3 stars
        for (let rep = 0; rep < 20; rep++) {
            const a = run("act").make(L)
            a.start()
            drawCheck(a, `${ln} level ${L + 1} start`)
            solve(a)
            if (!(a.done && a.stars == 3)) { check(false, `${ln} level ${L + 1}: perfect play gives 3 stars (done ${a.done}, stars ${a.stars})`); break }
        }
        check(true, `${ln} level ${L + 1}: perfect play gives 3 stars`)
        // random mashing: no crash, draws stay on screen, still solvable afterwards
        for (let rep = 0; rep < 10; rep++) {
            const a = run("act").make(L)
            a.start()
            for (let i = 0; i < 300 && !a.done; i++) {
                const b = BUTTONS[Math.floor(Math.random() * BUTTONS.length)]
                pressA = Math.random() < 0.2; pressB = Math.random() < 0.2
                a.button(b)
                pressA = pressB = false
                advance(a, Math.floor(Math.random() * 400))
                if (i % 15 == 0) drawCheck(a, `${ln} level ${L + 1} mashing`)
            }
            solve(a)
            if (!a.done || a.stars < 1 || a.stars > 3) { check(false, `${ln} level ${L + 1}: finishes after mashing`); break }
        }
        check(true, `${ln} level ${L + 1}: survives random buttons`)
    }
}

console.log(`${oks} checks passed` + (fails ? `, ${fails} FAILED` : ""))
process.exit(fails ? 1 : 0)
