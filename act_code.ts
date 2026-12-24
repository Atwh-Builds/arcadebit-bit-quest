// ============================================================
//  World 7, Code Lab: little programs made of tiles.
//  CodeAct runs one set of puzzles (p1 picks the set):
//    T_EVENT   WHEN [something happens] DO [something]: then try it
//    T_PATH    arrow tiles move Bitty over the 5x5 grid to the star
//              (with a REPEAT tile in "Loop It")
//    T_SENSOR  IF [the sensor sees something] THEN [do something]
//  Puzzles: [T_EVENT, event, action], [T_SENSOR, condition, action],
//           [T_PATH, slots, loop 0/1, start x, y, star x, y, rocks (y*5+x)...]
// ============================================================

namespace act {
    export const T_EVENT = 0
    export const T_PATH = 1
    export const T_SENSOR = 2

    export const CODE_SETS = [
        [[0, 0, 0], [0, 1, 1], [0, 2, 2]],
        [[1, 6, 0, 0, 4, 3, 4], [1, 6, 0, 0, 4, 2, 1, 10], [1, 6, 0, 0, 0, 4, 2, 2, 7]],
        [[1, 3, 1, 0, 2, 4, 2], [1, 3, 1, 0, 4, 3, 1, 21, 17, 13], [1, 3, 1, 0, 0, 4, 4]],
        [[2, 0, 0], [2, 1, 1], [2, 2, 2]],
        [[0, 1, 2], [1, 3, 1, 4, 4, 0, 0], [2, 3, 0]]
    ]

    // tile words (short, they go in the tiles)
    export function eventTile(i: number): string {
        if (i == 0) return txt.T("A pressed", "A ditekan")
        if (i == 1) return txt.T("B pressed", "B ditekan")
        return txt.T("shake", "goncang")
    }
    export function actionTile(i: number): string {
        if (i == 0) return txt.T("show HEART", "papar HATI")
        if (i == 1) return txt.T("play TUNE", "main LAGU")
        return txt.T("show SMILE", "papar SENYUM")
    }
    export function condTile(i: number): string {
        if (i == 0) return txt.T("DARK", "GELAP")
        if (i == 1) return txt.T("TILTED", "CONDONG")
        if (i == 2) return txt.T("HOT", "PANAS")
        return txt.T("LOUD", "BISING")
    }
    export function sensorActTile(i: number): string {
        if (i == 0) return txt.T("LEDs ON", "LED HIDUP")
        if (i == 1) return txt.T("BEEP", "BIP")
        if (i == 2) return txt.T("FAN ON", "KIPAS HIDUP")
        return txt.T("SMILE", "SENYUM")
    }
    // the tasks, as sentences
    export function eventTask(e: number, a: number): string {
        const ev = [txt.T("you press A", "kamu tekan A"), txt.T("you press B", "kamu tekan B"), txt.T("you shake it", "kamu goncang")]
        const ac = [txt.T("show a heart", "papar hati"), txt.T("play a tune", "main lagu"), txt.T("show a smile", "papar senyum")]
        return txt.T("Task: when ", "Tugas: bila ") + ev[e] + ", " + ac[a] + "."
    }
    export function sensorTask(cnd: number, a: number): string {
        const name = [txt.T("Night light", "Lampu malam"), txt.T("Tilt alarm", "Penggera condong"), txt.T("Cool fan", "Kipas sejuk"), txt.T("Clap light", "Lampu tepuk")]
        const cd = [txt.T("it is dark", "gelap"), txt.T("it is tilted", "condong"), txt.T("it is hot", "panas"), txt.T("it is loud", "bising")]
        const ac = [txt.T("turn the LEDs on", "hidupkan LED"), txt.T("beep", "bunyikan bip"), txt.T("turn the fan on", "hidupkan kipas"), txt.T("show a smile", "papar senyum")]
        return name[cnd] + ": " + txt.T("if ", "jika ") + cd[cnd] + ", " + ac[a] + "."
    }
}

class CodeAct extends Activity {
    round: number
    pz: number[]
    slots: number[]
    sel: number
    state: number         // 0 editing, 1 Bitty walking, 2 waiting for the event, 3 showing it worked
    steps: number[]       // cells Bitty walks through (-1 = bump)
    stepI: number
    stepAt: number
    bx: number
    by: number
    showAt: number
    shown: string         // what the code did (a picture on the LEDs)
    shakeBase: number
    hint: string

    constructor(level: number) {
        super(level)
        this.round = 0
        this.pz = []
        this.slots = []
        this.sel = 0
        this.state = 0
        this.steps = []
        this.stepI = 0
        this.stepAt = 0
        this.bx = 0
        this.by = 0
        this.showAt = 0
        this.shown = ""
        this.shakeBase = 0
        this.hint = ""
    }

    set(): number[][] { return act.CODE_SETS[this.p1] }
    type(): number { return this.pz[0] }
    loops(): boolean { return this.type() == act.T_PATH && this.pz[2] == 1 }
    pathSlots(): number { return this.pz[1] }

    start() { this.next() }

    next() {
        this.pz = this.set()[this.round]
        this.slots = []
        if (this.type() == act.T_PATH) {
            for (let i = 0; i < this.pathSlots(); i++) this.slots.push(0)
            if (this.loops()) this.slots.push(1)
            this.home()
        } else this.slots = [-1, -1]
        this.sel = 0
        this.state = 0
        this.shown = ""
        this.hint = ""
        this.led(this.type() == act.T_PATH ? art.ledDot(this.bx, this.by) : art.LED_QUESTION)
        this.dirty = true
    }

    home() {
        this.bx = this.pz[3]
        this.by = this.pz[4]
    }

    rock(x: number, y: number): boolean {
        for (let i = 7; i < this.pz.length; i++) if (this.pz[i] == y * 5 + x) return true
        return false
    }

    /** the arrow tiles in order, repeated as many times as the REPEAT tile says */
    moves(): number[] {
        const one: number[] = []
        for (let i = 0; i < this.pathSlots(); i++) if (this.slots[i] > 0) one.push(this.slots[i])
        const times = this.loops() ? this.slots[this.pathSlots()] : 1
        const all: number[] = []
        for (let t = 0; t < times; t++) for (let i = 0; i < one.length; i++) all.push(one[i])
        return all
    }

    /** the cells Bitty walks through for these moves (1 up, 2 right, 3 down, 4 left); -1 = bump */
    trace(mv: number[]): number[] {
        let x = this.pz[3]
        let y = this.pz[4]
        const out: number[] = []
        for (let i = 0; i < mv.length; i++) {
            const nx = x + (mv[i] == 2 ? 1 : (mv[i] == 4 ? -1 : 0))
            const ny = y + (mv[i] == 3 ? 1 : (mv[i] == 1 ? -1 : 0))
            if (nx < 0 || ny < 0 || nx > 4 || ny > 4 || this.rock(nx, ny)) {
                out.push(-1)
                return out
            }
            x = nx
            y = ny
            out.push(y * 5 + x)
        }
        return out
    }

    progress(): string { return (this.round + 1) + "/" + this.set().length }
    controls(): string {
        if (this.state == 2) return txt.T("TRY YOUR CODE!", "CUBA KOD KAMU!")
        return txt.T("UP/DOWN: PICK  LEFT/RIGHT: TILE  A: RUN", "PANAH: PILIH DAN TUKAR  A: JALANKAN")
    }

    // how many choices a tile has, and its lowest value
    choices(i: number): number {
        if (this.type() == act.T_PATH) return i < this.pathSlots() ? 5 : 4
        if (this.type() == act.T_EVENT) return 3
        return 4
    }
    lowest(i: number): number { return this.type() == act.T_PATH && i >= this.pathSlots() ? 1 : 0 }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        if (this.state == 1 && now >= this.stepAt) {
            this.stepAt = now + 350
            if (this.stepI < this.steps.length) {
                const p = this.steps[this.stepI]
                this.stepI++
                if (p < 0) {
                    this.oops(txt.T("Bump! Bitty hit something.", "Bum! Bitty terlanggar."))
                    this.reset()
                    return
                }
                this.bx = p % 5
                this.by = Math.idiv(p, 5)
                sfx.move()
                this.led(art.ledDot(this.bx, this.by))
            } else if (this.bx == this.pz[5] && this.by == this.pz[6]) {
                this.solved()
            } else {
                this.oops(txt.T("Bitty stopped, but not on the star.", "Bitty berhenti, tapi bukan di bintang."))
                this.reset()
            }
            this.dirty = true
        } else if (this.state == 2) {
            motion.update(dt)
            if (this.pz[1] == 2 && motion.shakes > this.shakeBase) this.doIt()
        } else if (this.state == 3 && now >= this.showAt) {
            this.solved()
        }
    }

    reset() {
        this.state = 0
        this.home()
        this.led(art.ledDot(this.bx, this.by))
        this.dirty = true
    }

    solved() {
        this.round++
        if (this.round >= this.set().length) {
            this.finish(act.starsFromMistakes(this.mistakes, 2))
            return
        }
        this.good(txt.T("Your code works!", "Kod kamu berjaya!"))
        this.next()
    }

    /** the event happened: the code does its action */
    doIt() {
        const a = this.pz[2]
        if (this.type() == act.T_EVENT) {
            if (a == 0) this.shown = art.LED_HEART
            else if (a == 1) { this.shown = art.LED_NOTE; sfx.win() }
            else this.shown = art.LED_SMILE
        } else {
            if (a == 1) sfx.note(1500, 300)
            this.shown = a == 0 ? art.LED_ALL : (a == 1 ? art.LED_NOTE : (a == 2 ? art.LED_STAR : art.LED_SMILE))
        }
        this.led(this.shown)
        this.state = 3
        this.showAt = game.runtime() + 1200
        this.dirty = true
    }

    run() {
        this.hint = ""
        if (this.type() == act.T_PATH) {
            const mv = this.moves()
            if (mv.length == 0) {
                this.hint = txt.T("Add some arrows first!", "Tambah anak panah dulu!")
                sfx.locked()
                this.dirty = true
                return
            }
            this.steps = this.trace(mv)
            this.stepI = 0
            this.stepAt = game.runtime() + 200
            this.home()
            this.state = 1
            sfx.select()
        } else if (this.slots[0] == this.pz[1] && this.slots[1] == this.pz[2]) {
            sfx.select()
            if (this.type() == act.T_EVENT) {
                this.state = 2
                this.shakeBase = motion.shakes
                this.led(art.LED_NONE)
            } else this.doIt()
        } else {
            this.oops(this.slots[0] < 0 || this.slots[1] < 0 ? txt.T("Fill in both tiles!", "Isi kedua-dua jubin!")
                : txt.T("That's not the task. Check the tiles!", "Itu bukan tugasnya. Semak jubin!"))
        }
        this.dirty = true
    }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        if (this.state == 2) {
            const e = this.pz[1]
            if ((e == 0 && b == act.BTN_A) || (e == 1 && b == act.BTN_B) || (e == 2 && !motion.real && b == act.BTN_DOWN)) this.doIt()
            return
        }
        if (this.state != 0) return
        const n = this.slots.length
        if (b == act.BTN_UP) { this.sel = (this.sel + n - 1) % n; sfx.move() }
        else if (b == act.BTN_DOWN) { this.sel = (this.sel + 1) % n; sfx.move() }
        else if (b == act.BTN_LEFT || b == act.BTN_RIGHT) {
            const k = this.choices(this.sel)
            const lo = this.lowest(this.sel)
            let v = this.slots[this.sel]
            if (v < lo) v = b == act.BTN_RIGHT ? lo : lo + k - 1
            else v = lo + (v - lo + (b == act.BTN_RIGHT ? 1 : k - 1)) % k
            this.slots[this.sel] = v
            sfx.tick()
        } else if (b == act.BTN_A) { this.run(); return }
        else return
        this.dirty = true
    }

    draw(c: Image) {
        this.drawFrame(c)
        if (this.type() == act.T_PATH) this.drawPath(c)
        else this.drawRule(c)
        if (this.hint.length > 0) ui.center(c, this.hint, 106, art.ORANGE)
        this.drawFeedback(c)
    }

    drawPath(c: Image) {
        const x0 = 6
        const y0 = 18
        for (let y = 0; y < 5; y++)
            for (let x = 0; x < 5; x++) {
                c.fillRect(x0 + x * 16, y0 + y * 16, 15, 15, art.PANEL)
                if (this.rock(x, y)) c.fillCircle(x0 + x * 16 + 7, y0 + y * 16 + 7, 6, art.GREY)
            }
        c.drawTransparentImage(art.STAR, x0 + this.pz[5] * 16 + 4, y0 + this.pz[6] * 16 + 4)
        c.drawTransparentImage(art.bitty(art.AVATARS[save.colour(save.slot)]), x0 + this.bx * 16, y0 + this.by * 16 - 1)
        ui.print(c, txt.T("Code:", "Kod:"), 92, 15, art.LIGHT)
        const n = this.pathSlots()
        for (let i = 0; i < this.slots.length; i++) {
            const loop = i >= n
            const y = loop ? 28 + n * 12 + 4 : 26 + i * 12
            const on = i == this.sel && this.state == 0
            ui.panel(c, 92, y, 60, 11, loop ? art.ORANGE : (on ? art.BLUE : art.DBLUE))
            if (on) ui.frame(c, 91, y - 1, 62, 13, art.YELLOW)
            if (loop) ui.print(c, txt.T("REPEAT x", "ULANG x") + this.slots[i], 95, y + 2, art.WHITE)
            else if (this.slots[i] > 0) ui.arrow(c, 122, y + 5, this.slots[i] - 1, 4, art.WHITE)
            else ui.print(c, "-", 119, y + 2, art.GREY)
        }
        if (this.loops()) {
            // the bracket: the tiles above go round again
            c.drawLine(89, 26, 89, 28 + n * 12 + 9, art.ORANGE)
            c.drawLine(89, 26, 91, 26, art.ORANGE)
        }
    }

    drawRule(c: Image) {
        const ev = this.type() == act.T_EVENT
        const task = ev ? act.eventTask(this.pz[1], this.pz[2]) : act.sensorTask(this.pz[1], this.pz[2])
        ui.para(c, task, 6, 15, 25, art.WHITE, 10)
        const words = [ev ? txt.T("WHEN", "BILA") : txt.T("IF", "JIKA"), ev ? txt.T("DO", "BUAT") : txt.T("THEN", "MAKA")]
        for (let i = 0; i < 2; i++) {
            const y = 50 + i * 20
            const on = i == this.sel && this.state == 0
            ui.panel(c, 8 + i * 10, y, 134 - i * 10, 17, i == 0 ? art.ORANGE : art.BLUE)
            if (on) ui.frame(c, 7 + i * 10, y - 1, 136 - i * 10, 19, art.YELLOW)
            ui.print(c, words[i], 12 + i * 10, y + 5, art.YELLOW)
            const v = this.slots[i]
            let s = "?"
            if (v >= 0) s = ev ? (i == 0 ? act.eventTile(v) : act.actionTile(v)) : (i == 0 ? act.condTile(v) : act.sensorActTile(v))
            ui.print(c, s, 48 + i * 4, y + 5, art.WHITE)
        }
        if (this.state == 2) {
            const e = this.pz[1]
            let s = e == 0 ? txt.T("Now press A!", "Sekarang tekan A!") : (e == 1 ? txt.T("Now press B!", "Sekarang tekan B!") : txt.T("Now shake it!", "Sekarang goncang!"))
            if (e == 2 && !motion.real) s = txt.T("Shake it! (DOWN = shake)", "Goncang! (BAWAH = goncang)")
            ui.center(c, s, 96, art.GREEN)
        } else if (this.state == 3) {
            ui.panel(c, 64, 90, 32, 26, art.BLACK)
            ui.ledGrid(c, 67, 92, this.shown, 3, 5, art.RED, art.PANEL)
        }
    }
}
