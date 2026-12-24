// ============================================================
//  World 2, LED City: the 5x5 LEDs.
//  DrawAct     turn LEDs on and off with a cursor (p1 0: light the
//              marked spots, p1 1: copy a picture)
//  XYAct       go to the LED at x, y
//  LedQuizAct  look at the real LEDs and pick what they show
//              (K_LEDMATCH: a picture, K_LEDWORD: a word, letter
//              by letter)
// ============================================================

namespace act {
    /** the pictures to light up in "Light It Up" */
    export const DRAW_EASY = [
        "#...#" + "....." + "....." + "....." + "#...#",
        "....." + "....." + "#####" + "....." + ".....",
        "..#.." + "..#.." + "#####" + "..#.." + "..#.."
    ]
    /** grid cell on screen */
    export const CELL = 14
}

/** the shared 5x5 editor: cursor, LEDs on/off, drawn big on screen */
class GridAct extends Activity {
    cx: number
    cy: number
    grid: boolean[]
    blinkAt: number
    blink: boolean

    constructor(level: number) {
        super(level)
        this.cx = 2
        this.cy = 2
        this.grid = []
        for (let i = 0; i < 25; i++) this.grid.push(false)
        this.blinkAt = 0
        this.blink = true
    }

    pattern(): string {
        let s = ""
        for (let i = 0; i < 25; i++) s = s + (this.grid[i] ? "#" : ".")
        return s
    }

    /** the real LEDs show the drawing, with the cursor LED blinking */
    showLeds() {
        let s = ""
        const at = this.cy * 5 + this.cx
        for (let i = 0; i < 25; i++) {
            let on = this.grid[i]
            if (i == at && this.blink) on = !on
            s = s + (on ? "#" : ".")
        }
        this.led(s)
    }

    tickBlink(now: number) {
        if (now >= this.blinkAt) {
            this.blinkAt = now + 300
            this.blink = !this.blink
            this.showLeds()
        }
    }

    /** arrows move the cursor; true when the button was an arrow */
    moveCursor(b: number): boolean {
        let dx = 0
        let dy = 0
        if (b == act.BTN_LEFT) dx = -1
        else if (b == act.BTN_RIGHT) dx = 1
        else if (b == act.BTN_UP) dy = -1
        else if (b == act.BTN_DOWN) dy = 1
        else return false
        this.cx = Math.max(0, Math.min(4, this.cx + dx))
        this.cy = Math.max(0, Math.min(4, this.cy + dy))
        sfx.move()
        this.blink = true
        this.blinkAt = game.runtime() + 300
        this.showLeds()
        this.dirty = true
        return true
    }

    /** the big grid on screen, with the cursor */
    drawGrid(c: Image, x0: number, y0: number, marks: string) {
        const s = act.CELL
        ui.panel(c, x0 - 3, y0 - 3, 5 * s + 4, 5 * s + 4, art.BLACK)
        for (let r = 0; r < 5; r++)
            for (let k = 0; k < 5; k++) {
                const i = r * 5 + k
                const x = x0 + k * s
                const y = y0 + r * s
                c.fillRect(x, y, s - 3, s - 3, this.grid[i] ? art.RED : art.PANEL)
                if (marks.length == 25 && marks.charAt(i) == "#")
                    ui.frame(c, x - 1, y - 1, s - 1, s - 1, art.YELLOW)
            }
        const cx = x0 + this.cx * s - 2
        const cy = y0 + this.cy * s - 2
        ui.frame(c, cx, cy, s + 1, s + 1, art.WHITE)
        ui.frame(c, cx + 1, cy + 1, s - 1, s - 1, art.WHITE)
    }
}

class DrawAct extends GridAct {
    round: number
    target: string

    constructor(level: number) {
        super(level)
        this.round = 0
        this.target = ""
    }

    rounds(): number { return this.p1 == 0 ? act.DRAW_EASY.length : 2 }

    start() { this.next() }

    next() {
        this.target = this.p1 == 0 ? act.DRAW_EASY[this.round] : (this.round == 0 ? art.LED_SMILE : art.LED_HOUSE)
        for (let i = 0; i < 25; i++) this.grid[i] = false
        this.cx = 2
        this.cy = 2
        this.showLeds()
        this.dirty = true
    }

    progress(): string { return (this.round + 1) + "/" + this.rounds() }
    controls(): string { return txt.T("ARROWS: MOVE  A: ON/OFF  B: CHECK", "PANAH: GERAK  A: HIDUP/MATI  B: SEMAK") }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        this.tickBlink(now)
    }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        if (this.moveCursor(b)) return
        if (b == act.BTN_A) {
            const i = this.cy * 5 + this.cx
            this.grid[i] = !this.grid[i]
            if (this.grid[i]) sfx.tick()
            else sfx.move()
            this.showLeds()
            this.dirty = true
        } else if (b == act.BTN_B) {
            if (this.pattern() == this.target) {
                this.round++
                if (this.round >= this.rounds()) {
                    this.led(this.target)
                    this.finish(act.starsFromMistakes(this.mistakes, 2))
                    return
                }
                this.good(txt.T("Perfect picture!", "Gambar sempurna!"))
                this.next()
            } else {
                let more = 0
                let extra = 0
                for (let i = 0; i < 25; i++) {
                    const want = this.target.charAt(i) == "#"
                    if (want && !this.grid[i]) more++
                    if (!want && this.grid[i]) extra++
                }
                this.oops(extra > 0 ? txt.T("Some LEDs should be off.", "Ada LED yang patut padam.")
                    : txt.T("Light " + more + " more LED" + (more == 1 ? "!" : "s!"), "Nyalakan " + more + " LED lagi!"))
            }
        }
    }

    draw(c: Image) {
        this.drawFrame(c)
        this.drawGrid(c, 12, 22, this.p1 == 0 ? this.target : "")
        if (this.p1 == 0) {
            ui.para(c, txt.T("Light up the yellow spots.", "Nyalakan tempat kuning."), 90, 24, 11, art.LIGHT, 10)
        } else {
            ui.print(c, txt.T("Copy this:", "Tiru ini:"), 92, 22, art.LIGHT)
            ui.panel(c, 100, 34, 44, 44, art.BLACK)
            ui.ledGrid(c, 104, 38, this.target, 6, 8, art.RED, art.PANEL)
        }
        ui.print(c, txt.T("B: check", "B: semak"), 92, 84, art.YELLOW)
        this.drawFeedback(c)
    }
}

class XYAct extends GridAct {
    round: number
    tx: number
    ty: number

    constructor(level: number) {
        super(level)
        this.round = 0
        this.tx = 0
        this.ty = 0
    }

    start() {
        this.cx = 0
        this.cy = 0
        this.next()
    }

    next() {
        let x = Math.randomRange(0, 4)
        let y = Math.randomRange(0, 4)
        if (act.testMode) { x = (this.round * 3 + 1) % 5; y = (this.round * 2 + 1) % 5 }
        if (x == this.cx && y == this.cy) x = (x + 2) % 5
        this.tx = x
        this.ty = y
        this.showLeds()
        this.dirty = true
    }

    progress(): string { return (this.round + 1) + "/" + this.p1 }
    controls(): string { return txt.T("ARROWS: MOVE  A: THIS ONE!", "PANAH: GERAK  A: YANG INI!") }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        this.tickBlink(now)
    }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        if (this.moveCursor(b)) return
        if (b != act.BTN_A) return
        if (this.cx == this.tx && this.cy == this.ty) {
            this.grid[this.cy * 5 + this.cx] = true
            this.round++
            if (this.round >= this.p1) {
                this.showLeds()
                this.finish(act.starsFromMistakes(this.mistakes, 2))
                return
            }
            this.good(txt.T("Found it!", "Jumpa!"))
            this.next()
        } else {
            this.oops(txt.T("That one is x=" + this.cx + ", y=" + this.cy + ".", "Itu x=" + this.cx + ", y=" + this.cy + "."))
        }
    }

    draw(c: Image) {
        this.drawFrame(c)
        const x0 = 24
        const y0 = 30
        this.drawGrid(c, x0, y0, "")
        for (let i = 0; i < 5; i++) {
            ui.tiny(c, "" + i, x0 + 4 + i * act.CELL, y0 - 10, art.YELLOW)
            ui.tiny(c, "" + i, x0 - 12, y0 + 3 + i * act.CELL, art.SKY)
        }
        ui.print(c, "x", x0 + 72, y0 - 13, art.YELLOW)
        ui.print(c, "y", x0 - 13, y0 + 70, art.SKY)
        ui.print(c, txt.T("Go to:", "Pergi ke:"), 106, 22, art.LIGHT)
        c.print("x=" + this.tx, 108, 36, art.YELLOW, ui.BIG)
        c.print("y=" + this.ty, 108, 58, art.SKY, ui.BIG)
        this.drawFeedback(c)
    }
}

class LedQuizAct extends Activity {
    round: number
    words: boolean            // K_LEDWORD: spell a word; else show a picture
    answer: number            // index into the pictures or the word list
    options: number[]         // 3 choices
    sel: number
    letterAt: number          // word: the letter shown last
    showing: boolean          // a letter is on (else the gap after it)
    letterUntil: number

    constructor(level: number) {
        super(level)
        this.round = 0
        this.words = levels.KIND[level] == levels.K_LEDWORD
        this.answer = -1
        this.options = [0, 1, 2]
        this.sel = 0
        this.letterAt = -1
        this.showing = false
        this.letterUntil = 0
    }

    wordList(): string[] {
        return txt.lang == txt.MS ? ["HAI", "BAS", "IBU", "ITU", "SATU", "ULAT", "NASI", "BOLA"]
            : ["HI", "CAT", "BUS", "SUN", "HAT", "BOAT", "LION", "CUBE"]
    }

    count(): number { return this.words ? this.wordList().length : 6 }

    start() { this.next() }

    next() {
        const n = this.count()
        let a = act.pick(0, n - 1, this.answer)
        if (act.testMode) a = this.round % n
        this.answer = a
        // two other choices, then shuffle the three
        const o = [a]
        while (o.length < 3) {
            const v = Math.randomRange(0, n - 1)
            if (o.indexOf(v) < 0) o.push(v)
        }
        const order = act.shuffled(3)
        this.options = [o[order[0]], o[order[1]], o[order[2]]]
        this.sel = 0
        this.letterAt = -1
        this.showing = false
        this.letterUntil = 0
        if (!this.words) this.led(art.ICONS[a])
        this.dirty = true
    }

    progress(): string { return (this.round + 1) + "/" + this.p1 }
    controls(): string { return txt.T("ARROWS: CHOOSE  A: ANSWER", "PANAH: PILIH  A: JAWAB") }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        if (!this.words || now < this.letterUntil) return
        // spell the word: each letter, a short gap, a longer gap at the end
        const w = this.wordList()[this.answer]
        if (this.showing) {
            this.led(art.LED_NONE)
            this.showing = false
            this.letterUntil = now + (this.letterAt == w.length - 1 ? 900 : 150)
        } else {
            this.letterAt = (this.letterAt + 1) % w.length
            this.led(art.letter(w.charAt(this.letterAt)))
            this.showing = true
            this.letterUntil = now + 700
        }
        if (!leds.present()) this.dirty = true
    }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        if (b == act.BTN_LEFT || b == act.BTN_UP) { this.sel = (this.sel + 2) % 3; sfx.move(); this.dirty = true }
        else if (b == act.BTN_RIGHT || b == act.BTN_DOWN) { this.sel = (this.sel + 1) % 3; sfx.move(); this.dirty = true }
        else if (b == act.BTN_A) {
            if (this.options[this.sel] == this.answer) {
                this.round++
                if (this.round >= this.p1) {
                    this.finish(act.starsFromMistakes(this.mistakes, 2))
                    return
                }
                this.good(txt.T("Yes! Sharp eyes!", "Ya! Mata tajam!"))
                this.next()
            } else {
                this.oops(txt.T("Not that one. Look at the LEDs again!", "Bukan itu. Lihat LED sekali lagi!"))
            }
        }
    }

    draw(c: Image) {
        this.drawFrame(c)
        const q = this.words ? txt.T("The LEDs spell a word. Which word?", "LED mengeja satu perkataan. Yang mana?")
            : txt.T("Look at the LEDs. Which picture is it?", "Lihat LED. Gambar yang mana?")
        ui.para(c, q, 4, 16, 20, art.LIGHT, 10)
        this.drawLedPreview(c, 132, 16)
        for (let i = 0; i < 3; i++) {
            const on = i == this.sel
            const v = this.options[i]
            if (this.words) {
                const y = 44 + i * 16
                ui.panel(c, 30, y, 100, 14, on ? art.BLUE : art.PANEL)
                if (on) ui.print(c, ">", 34, y + 3, art.YELLOW)
                const w = this.wordList()[v]
                ui.center(c, w, y + 3, art.WHITE)
            } else {
                const x = 12 + i * 48
                ui.panel(c, x, 44, 40, 44, on ? art.BLUE : art.PANEL)
                ui.ledGrid(c, x + 6, 48, art.ICONS[v], 4, 6, art.RED, art.BLACK)
                const nm = art.iconName(v)
                ui.tiny(c, nm, x + 20 - Math.idiv(ui.tinyWidth(nm), 2), 80, art.WHITE)
            }
        }
        this.drawFeedback(c)
    }
}
