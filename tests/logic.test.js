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
let sensorG = [0, 0, 1000], sensorM = [0, 0, 0]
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
const settingsStoreDelete = prefix => { for (const k of Object.keys(settingsStore)) if (k.startsWith(prefix)) delete settingsStore[k] }
const ctx = {
    console,
    Math: Object.create(Math),
    game: { runtime: () => now },
    control: { deviceDalVersion: () => "sim", runInParallel: () => { } },
    settings: {
        exists: k => k in settingsStore, readNumber: k => settingsStore[k],
        writeNumber: (k, v) => { settingsStore[k] = v }, remove: k => { delete settingsStore[k] }
    },
    controller: {
        A: { isPressed: () => pressA }, B: { isPressed: () => pressB },
        up: { isPressed: () => false }, down: { isPressed: () => false },
        left: { isPressed: () => false }, right: { isPressed: () => false },
    },
    radio: { setGroup() { }, sendNumber() { }, onReceivedNumber() { } },
    // real sensors, only used by the motion maths test (motion.real = true)
    tilt: { available: () => true, update() { }, axis: i => sensorG[i] },
    compass: { available: () => true, update() { }, axis: i => sensorM[i] },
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

const FILES = ["leds.ts", "art.ts", "txt.ts", "save.ts", "levels.ts", "ui.ts", "act.ts", "act_buttons.ts",
    "motion.ts", "act_leds.ts", "act_sound.ts", "act_tilt.ts", "act_compass.ts", "act_radio.ts", "act_code.ts"]
for (const f of FILES)
    vm.runInContext(ts.transpile(fs.readFileSync(path.join(root, f), "utf8"), { target: ts.ScriptTarget.ES2017 }), ctx, { filename: f })
const run = s => vm.runInContext(s, ctx)
const { txt, save, levels, act, ui, motion, art } = ctx
motion.init()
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

// ---------- every level is playable, LED pictures are 5x5 ----------
{
    for (let L = 0; L < levels.N; L++) check(levels.ready(L), `level ${L + 1} is playable`)
    const pics = [art.LED_A, art.LED_B, art.LED_AB, art.LED_SMILE, art.LED_SAD, art.LED_TICK, art.LED_CROSS,
        art.LED_HEART, art.LED_STAR, art.LED_QUESTION, art.LED_NOTE].concat(art.ICONS).concat(art.LED_ARROWS)
    for (const ch of art.LETTERS) pics.push(art.letter(ch))
    for (const p of pics) check(/^[#.]{25}$/.test(p), "LED picture is 25 dots: " + p)
    for (const w of ["HI", "CAT", "BUS", "SUN", "HAT", "BOAT", "LION", "CUBE", "HAI", "BAS", "IBU", "ITU", "SATU", "ULAT", "NASI", "BOLA"])
        for (const ch of w) check(art.LETTERS.indexOf(ch) >= 0, `letter ${ch} of ${w} has an LED picture`)
    for (let d = 0; d < 360; d += 7) check(/^[#.]{25}$/.test(art.ledNeedle(d)), "needle " + d)
}

// ---------- motion maths with a real (pretend) sensor mounted any way round ----------
{
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    const rot = (v, k, t) => {        // rotate v around unit k by t (Rodrigues)
        const c = Math.cos(t), s = Math.sin(t), d = dot(k, v)
        const x = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]]
        return [0, 1, 2].map(i => v[i] * c + x[i] * s + k[i] * d * (1 - c))
    }
    const rad = d => d * Math.PI / 180
    for (let trial = 0; trial < 40; trial++) {
        // the sensor's axes inside the console: a random rotation, sometimes mirrored
        let ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
        const k = [Math.random() - .5, Math.random() - .5, Math.random() - .5]
        const kn = Math.hypot(...k), kk = k.map(v => v / kn)
        const ang = Math.random() * 6.28
        ax = ax.map(v => rot(v, kk, ang))
        const mirror = trial % 2 == 1
        const offset = [Math.random() * 400 - 200, Math.random() * 400 - 200, Math.random() * 400 - 200]
        // world: x east, y north, z up. Field: north and down (like near the equator).
        const B = [0, 280, -120]
        // console pose: heading h (top edge, clockwise from north), tilts in degrees
        const pose = (h, right, away) => {
            let r = [Math.cos(rad(h)), -Math.sin(rad(h)), 0], f = [Math.sin(rad(h)), Math.cos(rad(h)), 0], n = [0, 0, 1]
            // tilt right: rotate around the top edge so the right edge goes down
            r = rot(r, f, rad(right)); n = rot(n, f, rad(right))
            // top away: rotate around the right edge so the top edge goes down
            f = rot(f, r, -rad(away)); n = rot(n, r, -rad(away))
            const toSensor = w => {        // world vector -> console (r, f, n) -> sensor axes
                const c = [dot(w, r), dot(w, f), dot(w, n)]
                const v = [0, 1, 2].map(i => ax[0][i] * c[0] + ax[1][i] * c[1] + ax[2][i] * c[2])
                if (mirror) v[0] = -v[0]
                return v
            }
            sensorG = toSensor([0, 0, 1000])     // a still accelerometer reads "up"
            sensorM = toSensor(B).map((v, i) => v + offset[i])
        }
        const settle = () => { for (let i = 0; i < 40; i++) { motion.update(20); motion.compassUpdate(20) } }
        motion.real = true
        motion.calibrated = false
        motion.compassReady = false
        // set-up: still (held tilted towards you, like playing), right, away
        pose(30, 0, -35); settle(); motion.calStep(0)
        pose(30, 25, -35); settle(); const ok1 = motion.calStep(1)
        pose(30, 0, -10); settle(); const ok2 = motion.calStep(2)
        check(ok1 && ok2 && motion.calibrated, `motion set-up works (trial ${trial})`)
        pose(30, 0, -35); settle(); motion.zero()
        pose(30, 20, -35); settle()
        const r1 = motion.right, f1 = motion.fwd
        pose(30, 0, -15); settle()
        const r2 = motion.right, f2 = motion.fwd
        pose(30, -20, -35); settle()
        const r3 = motion.right
        if (!(r1 > 250 && Math.abs(f1) < 120 && f2 > 250 && Math.abs(r2) < 120 && r3 < -250))
            check(false, `tilt directions (trial ${trial}, mirror ${mirror}): right ${r1}/${f1}, away ${r2}/${f2}, left ${r3}`)
        // compass turn lying flat, like SensorAct.spin
        const ms = [], gs = [0, 0, 0]
        for (let h = 0; h < 360; h += 10) { pose(h, 0, 0); settle(); ms.push(motion.rawField()); motion.gravity().forEach((v, i) => gs[i] += v) }
        motion.compassFrame(gs)
        const pr = ms.map(m => motion.project(m))
        const c0 = (Math.min(...pr.map(p => p[0])) + Math.max(...pr.map(p => p[0]))) / 2
        const c1 = (Math.min(...pr.map(p => p[1])) + Math.max(...pr.map(p => p[1]))) / 2
        motion.setCompassCentre(c0, c1)
        let worst = 0
        for (const [h, rt, aw] of [[0, 0, 0], [45, 0, 0], [90, 0, 0], [200, 0, 0], [300, 0, 0], [120, 10, 0], [250, 0, 10]]) {
            pose(h, rt, aw); settle(); settle()
            worst = Math.max(worst, Math.abs(motion.diff(motion.heading, h)))
            if (process.env.DBG) console.log(trial, mirror, h, rt, aw, motion.heading)
        }
        if (worst > 10) check(false, `compass heading (trial ${trial}, mirror ${mirror}) is off by ${worst} degrees`)
        else check(true, "compass heading")
    }
    motion.real = false
    motion.calibrated = false
    motion.compassReady = false
    for (let i = 0; i < 20; i++) settingsStoreDelete("bq_m")
}

// ---------- activities: drawing, mashing, perfect play ----------
function advance(a, ms) {
    for (let t = 0; t < ms; t += 20) { now += 20; a.update(now, 20) }
}
function drawCheck(a, label) {
    printed.length = 0
    a.draw(new FakeImage(160, 128))
    const help = a.controls()
    if (ui.tinyWidth(help) > 160) check(false, `${label}: help line too long: "${help}"`)
    if (printed.length) check(false, `${label}: text off screen: ${printed.slice(0, 3).join("; ")}`)
}
const B = { A: 1, B: 2, UP: 3, DOWN: 4, LEFT: 5, RIGHT: 6 }
function press(a, b, n) { for (let i = 0; i < (n || 1); i++) a.button(b) }
function until(a, cond, ms) { for (let t = 0; t < (ms || 10000) && !cond(); t += 20) advance(a, 20) }
function moveTo(a, x, y) {
    for (let g = 0; g < 10 && a.cx < x; g++) press(a, B.RIGHT)
    for (let g = 0; g < 10 && a.cx > x; g++) press(a, B.LEFT)
    for (let g = 0; g < 10 && a.cy < y; g++) press(a, B.DOWN)
    for (let g = 0; g < 10 && a.cy > y; g++) press(a, B.UP)
}
function pickOption(a, want, next) {
    for (let g = 0; g < 3 && a.options[a.sel] != want; g++) press(a, next)
}
function force(r, f, h, mag) {
    motion.forced = true
    motion.fR = r; motion.fF = f; motion.fH = h || 0; motion.fMag = mag || 0
}
function mazeStep(a) {        // breadth-first search from the ball to the star
    const key = (x, y) => y * 11 + x
    const prev = new Map([[key(a.px, a.py), -1]]), q = [[a.px, a.py]]
    let goal = null
    while (q.length) {
        const [x, y] = q.shift()
        if (a.cell(x, y) == "G") { goal = [x, y]; break }
        for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
            const nx = x + dx, ny = y + dy
            if (a.cell(nx, ny) != "#" && !prev.has(key(nx, ny))) { prev.set(key(nx, ny), key(x, y)); q.push([nx, ny]) }
        }
    }
    let c = key(...goal)
    while (prev.get(c) != key(a.px, a.py)) c = prev.get(c)
    const nx = c % 11, ny = Math.floor(c / 11)
    return nx > a.px ? 1 : nx < a.px ? 3 : ny > a.py ? 2 : 0
}
const codeCache = new Map()
function codeSolution(a) {      // try every program for a path puzzle
    const id = JSON.stringify(a.pz)
    if (codeCache.has(id)) return codeCache.get(id)
    const n = a.pathSlots(), loops = a.loops() ? [1, 2, 3, 4] : [1]
    let best = null
    const tiles = new Array(n).fill(0)
    const tryAll = i => {
        if (best) return
        if (i == n) {
            for (const t of loops) {
                const one = tiles.filter(v => v > 0), mv = []
                for (let k = 0; k < t; k++) mv.push(...one)
                const tr = a.trace(mv)
                if (mv.length && tr.length == mv.length && tr[tr.length - 1] == a.pz[6] * 5 + a.pz[5]) { best = tiles.concat(a.loops() ? [t] : []); return }
            }
            return
        }
        for (let v = 0; v <= 4; v++) { tiles[i] = v; tryAll(i + 1) }
    }
    tryAll(0)
    codeCache.set(id, best)
    return best
}
function solve(a) {
    const k = levels.KIND[a.level]
    force(0, 0, 0, 0); advance(a, 100)      // pretend sensors back to rest
    for (let step = 0; step < 2000 && !a.done; step++) {
        // sensor levels: set-up and "get ready" first
        if (a.phase !== undefined && a.phase != 3) {
            if (a.phase == 1) { force(0, 0, (step * 20) % 360); advance(a, 60) }
            else { press(a, B.A); advance(a, 50) }
            continue
        }
        if (k == levels.K_PRESS) {
            advance(a, 900)                    // let any feedback end
            if (a.prompt == 3) { pressA = true; a.button(act.BTN_A); pressA = false; a.button(act.BTN_B) }
            else a.button(a.prompt == 1 ? act.BTN_A : act.BTN_B)
            advance(a, 400)
        } else if (k == levels.K_REACT) {
            let guard = 0
            while (a.state != 1 && guard++ < 400) advance(a, 20)
            advance(a, 300)
            a.button(act.BTN_A)
            advance(a, 1500)
        } else if (k == levels.K_COUNT) {
            advance(a, 1500)
            for (let g = 0; g < 30 && a.count > 0; g++) a.button(act.BTN_DOWN)
            for (let i = 0; i < a.target; i++) a.button(act.BTN_A)
            a.button(act.BTN_B)
        } else if (k == levels.K_HOLD) {
            advance(a, 1500)
            a.button(act.BTN_A)
            advance(a, a.wantHold ? 900 : 100)
            a.button(act.BTN_A_UP)
        } else if (k == levels.K_DRAW) {
            advance(a, 1300)
            for (let i = 0; i < 25; i++) {
                if ((a.target[i] == "#") != a.grid[i]) { moveTo(a, i % 5, Math.floor(i / 5)); press(a, B.A) }
            }
            press(a, B.B)
        } else if (k == levels.K_XY) {
            advance(a, 1300)
            moveTo(a, a.tx, a.ty); press(a, B.A)
        } else if (k == levels.K_LEDMATCH || k == levels.K_LEDWORD) {
            advance(a, 1300)
            pickOption(a, a.answer, B.RIGHT); press(a, B.A)
        } else if (k == levels.K_PITCH) {
            advance(a, 1300); until(a, () => a.heard)
            press(a, a.b > a.a ? B.UP : B.DOWN)
        } else if (k == levels.K_ECHO) {
            advance(a, 1300); until(a, () => !a.listening)
            for (const p of a.seq.slice()) press(a, [B.UP, B.RIGHT, B.DOWN, B.LEFT][p])
        } else if (k == levels.K_SFXMATCH) {
            advance(a, 1300); until(a, () => a.heard)
            for (let g = 0; g < 3 && a.sel != a.shape; g++) press(a, B.RIGHT)
            press(a, B.A)
        } else if (k == levels.K_COMPOSE) {
            advance(a, 1300); until(a, () => !a.playing && !a.checking && !a.feedbackOn())
            const t = a.target()
            if (t) for (let i = 0; i < 4; i++) {
                for (let g = 0; g < 4 && a.sel != i; g++) press(a, B.RIGHT)
                for (let g = 0; g < 8 && a.notes[i] < t[i]; g++) press(a, B.UP)
                for (let g = 0; g < 8 && a.notes[i] > t[i]; g++) press(a, B.DOWN)
            }
            press(a, B.A); until(a, () => !a.checking)
        } else if (k == levels.K_TILTDIR) {
            force(0, 0); advance(a, 1000)
            const d = a.dir
            force(d == 1 ? 600 : d == 3 ? -600 : 0, d == 0 ? 600 : d == 2 ? -600 : 0); advance(a, 600)
        } else if (k == levels.K_BUBBLE) {
            force(Math.round((80 - a.tx) * 500 / 44), Math.round((a.ty - 64) * 500 / 32)); advance(a, 1000)
        } else if (k == levels.K_MAZE) {
            advance(a, 100)
            if (a.feedbackOn()) { advance(a, 800); continue }
            const d = mazeStep(a)
            force(d == 1 ? 600 : d == 3 ? -600 : 0, d == 0 ? 600 : d == 2 ? -600 : 0)
            const x = a.px, y = a.py
            until(a, () => a.px != x || a.py != y || a.done, 600)
        } else if (k == levels.K_SHAKE) {
            advance(a, 1300)
            press(a, B.A, a.target() - a.count)
            advance(a, 50)
        } else if (k == levels.K_CATCH) {
            force(Math.max(-450, Math.min(450, Math.round((a.sx - 80) * 450 / 66))), 0); advance(a, 100)
        } else if (k == levels.K_CALIB) {
            press(a, B.A)
        } else if (k == levels.K_NORTH) {
            advance(a, 900)
            force(0, 0, 180); advance(a, 100); force(0, 0, 0); advance(a, 1200)
        } else if (k == levels.K_NESW) {
            advance(a, 900)
            force(0, 0, a.target * 90); advance(a, 1200)
        } else if (k == levels.K_MAGNET) {
            force(0, 0, 0, 900); advance(a, 700); force(0, 0, 0, 0); advance(a, 900)
        } else if (k == levels.K_RADIOSEND) {
            advance(a, 1300)
            for (let g = 0; g < 6 && a.sel != a.want; g++) press(a, B.RIGHT)
            press(a, B.A); advance(a, 900)
        } else if (k == levels.K_GROUP) {
            advance(a, 1300)
            for (let g = 0; g < 9 && a.group != a.target; g++) press(a, B.UP)
            press(a, B.A)
        } else if (k == levels.K_DECODE) {
            advance(a, 1300); until(a, () => a.shown >= a.word().length)
            for (let g = 0; g < 3 && a.options[a.sel] != a.answer; g++) press(a, B.DOWN)
            press(a, B.A)
        } else if (k == levels.K_SIGNAL) {
            advance(a, 1300)
            for (let g = 0; g < 9 && a.px < a.tx; g++) press(a, B.RIGHT)
            for (let g = 0; g < 9 && a.px > a.tx; g++) press(a, B.LEFT)
            for (let g = 0; g < 9 && a.py < a.ty; g++) press(a, B.DOWN)
            for (let g = 0; g < 9 && a.py > a.ty; g++) press(a, B.UP)
            press(a, B.A)
        } else if (k == levels.K_CODE) {
            advance(a, 1300)
            if (a.state == 2) { press(a, [B.A, B.B, B.DOWN][a.pz[1]]); advance(a, 100); continue }
            if (a.state != 0) { advance(a, 500); continue }
            const want = a.type() == act.T_PATH ? codeSolution(a) : [a.pz[1], a.pz[2]]
            if (!want) { check(false, `code puzzle has a solution: ${JSON.stringify(a.pz)}`); return }
            for (let i = 0; i < want.length; i++) {
                for (let g = 0; g < 10 && a.sel != i; g++) press(a, B.DOWN)
                for (let g = 0; g < 10 && a.slots[i] != want[i]; g++) press(a, B.RIGHT)
            }
            press(a, B.A)
            if (a.type() == act.T_EVENT) { advance(a, 100); press(a, [B.A, B.B, B.DOWN][a.pz[1]]) }
            until(a, () => a.state == 0 || a.done || a.round >= a.set().length, 8000)
        }
    }
    motion.forced = false
}
const BUTTONS = [1, 2, 3, 4, 5, 6, 8, 9]
const ONLY = process.env.LEVEL ? Number(process.env.LEVEL) - 1 : -1
const REPS = Number(process.env.REPS || 20)
for (let L = 0; L < levels.N; L++) {
    if (!levels.ready(L) || (ONLY >= 0 && L != ONLY)) continue
    const t0 = Date.now()
    for (const [ln, code] of LANGS) {
        txt.lang = code
        // perfect play -> 3 stars
        for (let rep = 0; rep < REPS; rep++) {
            const a = run("act").make(L)
            a.start()
            drawCheck(a, `${ln} level ${L + 1} start`)
            solve(a)
            if (!(a.done && a.stars == 3)) { check(false, `${ln} level ${L + 1}: perfect play gives 3 stars (done ${a.done}, stars ${a.stars})`); break }
        }
        check(true, `${ln} level ${L + 1}: perfect play gives 3 stars`)
        // random mashing: no crash, draws stay on screen, still solvable afterwards
        for (let rep = 0; rep < Math.ceil(REPS / 2); rep++) {
            const a = run("act").make(L)
            a.start()
            for (let i = 0; i < 300 && !a.done; i++) {
                const b = BUTTONS[Math.floor(Math.random() * BUTTONS.length)]
                pressA = Math.random() < 0.2; pressB = Math.random() < 0.2
                if (Math.random() < 0.3) force(Math.random() * 1400 - 700, Math.random() * 1400 - 700, Math.random() * 360, Math.random() * 900)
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
    if (process.env.TIMING) console.log(`level ${L + 1}: ${Date.now() - t0} ms`)
}

console.log(`${oks} checks passed` + (fails ? `, ${fails} FAILED` : ""))
process.exit(fails ? 1 : 0)
