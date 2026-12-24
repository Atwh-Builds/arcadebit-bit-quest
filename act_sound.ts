// ============================================================
//  World 3, Sound Valley: the speaker.
//  PitchAct  two sounds: was the second one higher or lower?
//  EchoAct   Bitty plays a little tune on 4 pads, play it back
//  ShapeAct  does the sound go up, down or stay the same?
//  TuneAct   copy Bitty's 4-note tune, then make your own
//  SoundAct is the shared part: a queue of notes played on time
//  from update(), so the screen never waits.
// ============================================================

namespace act {
    /** C major, two octaves (Hz) */
    export const SCALE = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698, 784, 880, 988, 1047]
    /** the echo pads: up, right, down, left (higher pads sound higher) */
    export const PADS = [1047, 784, 523, 659]
    /** the notes of the tune maker, low to high */
    export const TUNE = [523, 587, 659, 698, 784, 880, 988, 1047]
    export const TUNES = [[0, 2, 4, 7], [7, 5, 4, 2]]
}

class SoundAct extends Activity {
    qf: number[]          // frequency (0 = rest)
    qms: number[]
    qtag: number[]        // passed to onNote() as each note starts
    qAt: number
    playing: boolean

    constructor(level: number) {
        super(level)
        this.qf = []
        this.qms = []
        this.qtag = []
        this.qAt = 0
        this.playing = false
    }

    queue(f: number, ms: number, tag: number) {
        this.qf.push(f)
        this.qms.push(ms)
        this.qtag.push(tag)
        if (!this.playing) {
            this.playing = true
            this.qAt = game.runtime()
        }
    }

    stopSound() {
        this.qf = []
        this.qms = []
        this.qtag = []
        this.playing = false
    }

    /** call from update() */
    tickSound(now: number) {
        if (!this.playing || now < this.qAt) return
        if (this.qf.length == 0) {
            this.playing = false
            this.onNote(-1)
            return
        }
        const f = this.qf.shift()
        const ms = this.qms.shift()
        const tag = this.qtag.shift()
        if (f > 0) sfx.note(f, ms - 40)
        this.qAt = now + ms
        this.onNote(tag)
    }

    /** a note starts (tag), or -1: the queue is done */
    onNote(tag: number) { }
}

class PitchAct extends SoundAct {
    round: number
    a: number             // index into SCALE
    b: number
    now: number           // 0 none, 1 or 2: that sound is playing
    heard: boolean        // both sounds played at least once

    constructor(level: number) {
        super(level)
        this.round = 0
        this.a = 0
        this.b = 0
        this.now = 0
        this.heard = false
    }

    start() { this.next() }

    next() {
        // far apart (at least 4 steps of the scale): easy to hear
        let a = Math.randomRange(0, act.SCALE.length - 1)
        let b = Math.randomRange(0, act.SCALE.length - 1)
        if (act.testMode) { a = 3 + (this.round % 2) * 6; b = 9 - (this.round % 2) * 6 }
        while (Math.abs(a - b) < 4) b = Math.randomRange(0, act.SCALE.length - 1)
        this.a = a
        this.b = b
        this.heard = false
        this.playBoth()
    }

    playBoth() {
        this.stopSound()
        this.queue(0, 400, 0)
        this.queue(act.SCALE[this.a], 600, 1)
        this.queue(0, 350, 0)
        this.queue(act.SCALE[this.b], 600, 2)
        this.led(art.LED_NOTE)
    }

    onNote(tag: number) {
        if (tag < 0) { this.heard = true; this.now = 0; this.led(art.LED_QUESTION) }
        else this.now = tag
        this.dirty = true
    }

    progress(): string { return (this.round + 1) + "/" + this.p1 }
    controls(): string { return txt.T("UP: HIGHER  DOWN: LOWER  B: AGAIN", "ATAS: TINGGI  BAWAH: RENDAH  B: LAGI") }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        this.tickSound(now)
    }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        if (b == act.BTN_B) { this.playBoth(); return }
        if (!this.heard || (b != act.BTN_UP && b != act.BTN_DOWN)) return
        const higher = this.b > this.a
        if ((b == act.BTN_UP) == higher) {
            this.round++
            if (this.round >= this.p1) {
                this.finish(act.starsFromMistakes(this.mistakes, 2))
                return
            }
            this.good(higher ? txt.T("Yes, it went HIGHER!", "Ya, ia lebih TINGGI!") : txt.T("Yes, it went LOWER!", "Ya, ia lebih RENDAH!"))
            this.next()
        } else {
            this.oops(txt.T("Listen again (B) and try!", "Dengar lagi (B) dan cuba!"))
        }
    }

    draw(c: Image) {
        this.drawFrame(c)
        for (let i = 1; i <= 2; i++) {
            const x = i == 1 ? 22 : 98
            const on = this.now == i
            ui.panel(c, x, 18, 40, 34, on ? art.PURPLE : art.PANEL)
            c.print("" + i, x + 15, 22, art.WHITE, ui.BIG)
            if (on) ui.arc(c, x + 20, 30, 18, 300, 420, art.YELLOW)
        }
        ui.center(c, txt.T("Sound 2: higher or lower?", "Bunyi 2 tinggi/rendah?"), 58, this.heard ? art.WHITE : art.GREY)
        ui.arrow(c, 46, 84, 0, 10, art.GREEN)
        ui.arrow(c, 114, 84, 2, 10, art.ORANGE)
        const hi = txt.T("HIGHER", "TINGGI")
        const lo = txt.T("LOWER", "RENDAH")
        ui.print(c, hi, 46 - hi.length * 3, 98, art.GREEN)
        ui.print(c, lo, 114 - lo.length * 3, 98, art.ORANGE)
        this.drawFeedback(c)
    }
}

class EchoAct extends SoundAct {
    round: number
    seq: number[]
    pos: number           // how much of the tune the player has played back
    lit: number           // pad lit up (-1 none)
    litUntil: number
    listening: boolean    // Bitty is playing

    constructor(level: number) {
        super(level)
        this.round = 0
        this.seq = []
        this.pos = 0
        this.lit = -1
        this.litUntil = 0
        this.listening = false
    }

    start() { this.next() }

    next() {
        this.seq = []
        const n = this.round + 2
        for (let i = 0; i < n; i++) {
            let p = Math.randomRange(0, 3)
            if (act.testMode) p = (i + this.round) % 4
            this.seq.push(p)
        }
        this.playSeq()
    }

    playSeq() {
        this.stopSound()
        this.pos = 0
        this.listening = true
        this.queue(0, 600, -2)
        for (let i = 0; i < this.seq.length; i++) {
            this.queue(act.PADS[this.seq[i]], 450, this.seq[i])
            this.queue(0, 150, -2)
        }
        this.dirty = true
    }

    onNote(tag: number) {
        if (tag == -1) { this.listening = false; this.lit = -1; this.led(art.LED_QUESTION) }
        else if (tag >= 0) { this.lit = tag; this.led(art.LED_ARROWS[tag]) }
        else { this.lit = -1; this.led(art.LED_NONE) }
        this.dirty = true
    }

    progress(): string { return (this.round + 1) + "/" + this.p1 }
    controls(): string { return txt.T("ARROWS: PLAY THE PADS  B: AGAIN", "PANAH: MAIN PAD  B: LAGI") }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        this.tickSound(now)
        if (!this.listening && this.lit >= 0 && now >= this.litUntil) {
            this.lit = -1
            this.led(art.LED_NONE)
            this.dirty = true
        }
    }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        if (b == act.BTN_B) { this.playSeq(); return }
        if (this.listening) return
        let p = -1
        if (b == act.BTN_UP) p = 0
        else if (b == act.BTN_RIGHT) p = 1
        else if (b == act.BTN_DOWN) p = 2
        else if (b == act.BTN_LEFT) p = 3
        if (p < 0) return
        sfx.note(act.PADS[p], 300)
        this.lit = p
        this.litUntil = game.runtime() + 300
        this.led(art.LED_ARROWS[p])
        this.dirty = true
        if (p != this.seq[this.pos]) {
            this.oops(txt.T("Not quite! Listen again.", "Hampir! Dengar lagi."))
            this.playSeq()
            return
        }
        this.pos++
        if (this.pos >= this.seq.length) {
            this.round++
            if (this.round >= this.p1) {
                this.finish(act.starsFromMistakes(this.mistakes, 2))
                return
            }
            this.good(txt.T("Echo! Well done!", "Gema! Bagus!"))
            this.next()
        }
    }

    draw(c: Image) {
        this.drawFrame(c)
        ui.center(c, this.listening ? txt.T("Listen to Bitty...", "Dengar Bitty...") : txt.T("Your turn! Play it back.", "Giliran kamu! Main semula."), 14, this.listening ? art.SKY : art.YELLOW)
        const cx = 80
        const cy = 59
        const xs = [cx, cx + 30, cx, cx - 30]
        const ys = [cy - 25, cy, cy + 25, cy]
        const cols = [art.GREEN, art.BLUE, art.RED, art.YELLOW]
        for (let p = 0; p < 4; p++) {
            const on = this.lit == p
            c.fillCircle(xs[p], ys[p], 12, on ? cols[p] : art.PANEL)
            ui.arrow(c, xs[p], ys[p], p, 7, on ? art.WHITE : cols[p])
        }
        // how far through the tune
        const n = this.seq.length
        for (let i = 0; i < n; i++) c.fillCircle(80 - (n - 1) * 5 + i * 10, 106, 3, i < this.pos ? art.GREEN : art.PANEL)
        this.drawFeedback(c)
    }
}

class ShapeAct extends SoundAct {
    round: number
    shape: number         // 0 goes up, 1 stays the same, 2 goes down
    sel: number
    heard: boolean
    last: number

    constructor(level: number) {
        super(level)
        this.round = 0
        this.shape = 0
        this.sel = 0
        this.heard = false
        this.last = -1
    }

    start() { this.next() }

    next() {
        let s = act.pick(0, 2, this.last)
        if (act.testMode) s = this.round % 3
        this.shape = s
        this.last = s
        this.sel = 1
        this.playIt()
    }

    playIt() {
        this.stopSound()
        this.heard = false
        this.queue(0, 300, 0)
        this.queue(0, 1100, 1)
        this.led(art.LED_NOTE)
    }

    onNote(tag: number) {
        if (tag == 1) {
            if (this.shape == 0) sfx.sweep(300, 1400, 1000)
            else if (this.shape == 2) sfx.sweep(1400, 300, 1000)
            else sfx.sweep(700, 700, 1000)
        } else if (tag < 0) {
            this.heard = true
            this.led(art.LED_QUESTION)
            this.dirty = true
        }
    }

    progress(): string { return (this.round + 1) + "/" + this.p1 }
    controls(): string { return txt.T("LEFT/RIGHT: CHOOSE  A: ANSWER  B: AGAIN", "KIRI/KANAN: PILIH  A: JAWAB  B: LAGI") }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        this.tickSound(now)
    }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        if (b == act.BTN_B) { this.playIt(); return }
        if (b == act.BTN_LEFT) { this.sel = (this.sel + 2) % 3; sfx.move(); this.dirty = true }
        else if (b == act.BTN_RIGHT) { this.sel = (this.sel + 1) % 3; sfx.move(); this.dirty = true }
        else if (b == act.BTN_A && this.heard) {
            if (this.sel == this.shape) {
                this.round++
                if (this.round >= this.p1) {
                    this.finish(act.starsFromMistakes(this.mistakes, 2))
                    return
                }
                this.good(txt.T("You heard its shape!", "Kamu dengar bentuknya!"))
                this.next()
            } else {
                this.oops(txt.T("Listen again (B)!", "Dengar lagi (B)!"))
            }
        }
    }

    draw(c: Image) {
        this.drawFrame(c)
        ui.paraCenter(c, txt.T("Does the sound go up, stay the same or go down?", "Bunyi naik, sama atau turun?"), 16, 26, art.LIGHT, 10)
        const names = [txt.T("UP", "NAIK"), txt.T("SAME", "SAMA"), txt.T("DOWN", "TURUN")]
        for (let i = 0; i < 3; i++) {
            const x = 10 + i * 48
            const on = i == this.sel
            ui.panel(c, x, 44, 44, 44, on ? art.BLUE : art.PANEL)
            const y0 = i == 0 ? 78 : (i == 1 ? 66 : 54)
            const y1 = i == 0 ? 54 : (i == 1 ? 66 : 78)
            for (let t = 0; t < 3; t++) c.drawLine(x + 6, y0 + t, x + 37, y1 + t, on ? art.YELLOW : art.SKY)
            ui.tiny(c, names[i], x + 22 - Math.idiv(ui.tinyWidth(names[i]), 2), 82, art.WHITE)
        }
        if (!this.heard) ui.center(c, txt.T("Listen...", "Dengar..."), 94, art.SKY)
        this.drawFeedback(c)
    }
}

class TuneAct extends SoundAct {
    round: number         // 0, 1: copy Bitty's tune; 2: your own
    notes: number[]       // the player's 4 notes (index into TUNE)
    sel: number
    nowPlaying: number    // slot playing (-1 none)
    checking: boolean     // the player's tune is playing, check it at the end

    constructor(level: number) {
        super(level)
        this.round = 0
        this.notes = [0, 0, 0, 0]
        this.sel = 0
        this.nowPlaying = -1
        this.checking = false
    }

    rounds(): number { return act.TUNES.length + 1 }
    free(): boolean { return this.round >= act.TUNES.length }
    target(): number[] { return this.free() ? null : act.TUNES[this.round] }

    start() { this.next() }

    next() {
        this.notes = [0, 0, 0, 0]
        this.sel = 0
        this.checking = false
        if (!this.free()) this.playTune(this.target())
        this.showLeds()
        this.dirty = true
    }

    playTune(t: number[]) {
        this.stopSound()
        this.queue(0, 300, -2)
        for (let i = 0; i < 4; i++) this.queue(act.TUNE[t[i]], 420, i)
    }

    onNote(tag: number) {
        this.nowPlaying = tag >= 0 ? tag : -1
        this.dirty = true
        if (tag == -1 && this.checking) {
            this.checking = false
            this.check()
        }
    }

    /** the player's tune as 4 bars on the LEDs */
    showLeds() {
        let s = ""
        for (let r = 0; r < 5; r++)
            for (let k = 0; k < 5; k++) {
                const h = k < 4 ? 1 + Math.idiv(this.notes[k] * 4, 7) : 0
                s = s + (5 - r <= h ? "#" : ".")
            }
        this.led(s)
    }

    check() {
        if (this.free()) {
            this.finish(act.starsFromMistakes(this.mistakes, 2))
            return
        }
        const t = this.target()
        let ok = true
        for (let i = 0; i < 4; i++) if (this.notes[i] != t[i]) ok = false
        if (ok) {
            this.round++
            this.good(this.free() ? txt.T("Now make your own tune!", "Sekarang cipta lagu kamu!") : txt.T("Same tune! Great!", "Lagu sama! Hebat!"))
            this.next()
        } else this.oops(txt.T("Not the same. Look at the dots!", "Tidak sama. Lihat titik-titik!"))
    }

    progress(): string { return (this.round + 1) + "/" + this.rounds() }
    controls(): string {
        return this.free() ? txt.T("ARROWS: NOTES  A: PLAY MY TUNE", "PANAH: NOT  A: MAIN LAGU SAYA")
            : txt.T("ARROWS: NOTES  A: PLAY  B: HEAR BITTY", "PANAH: NOT  A: MAIN  B: DENGAR BITTY")
    }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        this.tickSound(now)
    }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        if (this.checking) return
        if (b == act.BTN_LEFT) { this.sel = (this.sel + 3) % 4; sfx.move() }
        else if (b == act.BTN_RIGHT) { this.sel = (this.sel + 1) % 4; sfx.move() }
        else if (b == act.BTN_UP || b == act.BTN_DOWN) {
            const n = this.notes[this.sel] + (b == act.BTN_UP ? 1 : -1)
            this.notes[this.sel] = Math.max(0, Math.min(act.TUNE.length - 1, n))
            sfx.note(act.TUNE[this.notes[this.sel]], 250)
            this.showLeds()
        } else if (b == act.BTN_B && !this.free()) {
            this.playTune(this.target())
        } else if (b == act.BTN_A) {
            this.checking = true
            this.playTune(this.notes)
        } else return
        this.dirty = true
    }

    draw(c: Image) {
        this.drawFrame(c)
        ui.center(c, this.free() ? txt.T("Make your own tune!", "Cipta lagu kamu sendiri!") : txt.T("Copy Bitty's tune", "Tiru lagu Bitty"), 15, art.LIGHT)
        // the staff: 8 lines, low notes at the bottom
        for (let n = 0; n < 8; n++) c.drawLine(18, 86 - n * 8, 142, 86 - n * 8, art.PANEL)
        const t = this.target()
        for (let i = 0; i < 4; i++) {
            const x = 34 + i * 31
            if (i == this.sel) ui.frame(c, x - 12, 26, 25, 66, art.WHITE)
            if (t) c.drawCircle(x, 86 - t[i] * 8, 5, art.YELLOW)
            c.fillCircle(x, 86 - this.notes[i] * 8, 3, this.nowPlaying == i ? art.GREEN : art.PINK)
        }
        if (t) ui.tinyCenter(c, txt.T("YELLOW: BITTY   PINK: YOU", "KUNING: BITTY   MERAH JAMBU: KAMU"), 96, art.YELLOW)
        this.drawFeedback(c)
    }
}
