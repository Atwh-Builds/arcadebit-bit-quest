// ============================================================
//  World 1, Button Town: inputs.
//  PressAct  press the button shown (A, B, and A+B in level 5)
//  ReactAct  reaction time: press A when the LEDs light up
//  CountAct  count up with A to a number, check with B
//  HoldAct   tell a TAP from a HOLD
// ============================================================

namespace act {
    export const AB_WINDOW_MS = 250      // A and B within this time count as A+B
    export const TAP_MAX_MS = 500
    export const HOLD_MS = 1000
}

class PressAct extends Activity {
    done_: number          // correct presses so far
    prompt: number         // 1 = A, 2 = B, 3 = A+B
    pending: number        // first button of a possible A+B, 0 = none
    pendingAt: number
    last: number
    repeats: number

    constructor(level: number) {
        super(level)
        this.done_ = 0
        this.prompt = 1
        this.pending = 0
        this.pendingAt = 0
        this.last = 0
        this.repeats = 0
    }

    start() { this.next() }

    next() {
        const top = this.p2 == 1 ? 3 : 2
        let p = Math.randomRange(1, top)
        if (act.testMode) p = this.done_ % top + 1
        if (p == this.last) this.repeats++
        else this.repeats = 0
        if (this.repeats >= 2 && !act.testMode) {        // never the same 3 times in a row
            p = p % top + 1
            this.repeats = 0
        }
        this.last = p
        this.prompt = p
        leds.show(p == 1 ? art.LED_A : (p == 2 ? art.LED_B : art.LED_AB))
        this.dirty = true
    }

    progress(): string { return (this.done_ + 1) + "/" + this.p1 }

    controls(): string {
        return this.p2 == 1 ? txt.T("PRESS A, B OR A+B", "TEKAN A, B ATAU A+B") : txt.T("PRESS A OR B", "TEKAN A ATAU B")
    }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return     // wait after a mistake
        if (b != act.BTN_A && b != act.BTN_B) return
        if (this.p2 != 1) {
            this.resolve(b == act.BTN_A ? 1 : 2)
            return
        }
        if (this.pending != 0 && this.pending != b) {
            this.pending = 0
            this.resolve(3)
            return
        }
        const other = b == act.BTN_A ? controller.B.isPressed() : controller.A.isPressed()
        if (other) {
            this.resolve(3)
            return
        }
        this.pending = b
        this.pendingAt = game.runtime()
    }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        if (this.pending != 0 && now - this.pendingAt > act.AB_WINDOW_MS) {
            const p = this.pending
            this.pending = 0
            this.resolve(p == act.BTN_A ? 1 : 2)
        }
    }

    resolve(got: number) {
        if (got == this.prompt) {
            this.done_++
            if (this.done_ >= this.p1) {
                this.finish(act.starsFromMistakes(this.mistakes, 2))
                return
            }
            this.good(txt.T("Great!", "Hebat!"))
            this.next()
        } else {
            this.oops(txt.T("Oops! Look again.", "Alamak! Lihat lagi."))
        }
    }

    draw(c: Image) {
        this.drawFrame(c)
        ui.center(c, txt.T("Press this:", "Tekan ini:"), 20, art.LIGHT)
        if (this.prompt == 1) ui.bigButton(c, 80, 54, "A", art.ORANGE)
        else if (this.prompt == 2) ui.bigButton(c, 80, 54, "B", art.BLUE)
        else {
            ui.bigButton(c, 52, 54, "A", art.ORANGE)
            ui.centerBig(c, "+", 47, art.WHITE)
            ui.bigButton(c, 108, 54, "B", art.BLUE)
        }
        // progress dots
        const x0 = 80 - (this.p1 - 1) * 5
        for (let i = 0; i < this.p1; i++)
            c.fillCircle(x0 + i * 10, 82, 3, i < this.done_ ? art.GREEN : art.PANEL)
        this.drawFeedback(c)
    }
}

class ReactAct extends Activity {
    round: number
    state: number          // 0 waiting, 1 lights on, 2 showing the time
    goAt: number
    shownAt: number
    lastMs: number
    totalMs: number

    constructor(level: number) {
        super(level)
        this.round = 0
        this.state = 0
        this.goAt = 0
        this.shownAt = 0
        this.lastMs = 0
        this.totalMs = 0
    }

    start() { this.wait() }

    wait() {
        this.state = 0
        this.goAt = game.runtime() + Math.randomRange(1500, 3500)
        leds.show(art.LED_NONE)
        this.dirty = true
    }

    progress(): string { return Math.min(this.round + 1, this.p1) + "/" + this.p1 }
    controls(): string { return txt.T("A: WHEN THE LIGHTS COME ON", "A: BILA LAMPU MENYALA") }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        if (this.state == 0 && now >= this.goAt && !this.feedbackOn()) {
            this.state = 1
            this.goAt = now
            leds.show(art.LED_ALL)
            sfx.tick()
            this.dirty = true
        } else if (this.state == 2 && now - this.shownAt > 1300) {
            if (this.round >= this.p1) {
                const avg = Math.idiv(this.totalMs, this.p1)
                this.finish(avg < 600 ? 3 : (avg < 1000 ? 2 : 1))
            } else this.wait()
        }
    }

    button(b: number) {
        if (b != act.BTN_A) return
        const now = game.runtime()
        if (this.state == 0) {
            this.oops(txt.T("Too soon! Wait for the lights.", "Terlalu awal! Tunggu lampu."))
            this.goAt = now + Math.randomRange(2000, 3500)
        } else if (this.state == 1) {
            this.lastMs = now - this.goAt
            this.totalMs += this.lastMs
            this.round++
            this.state = 2
            this.shownAt = now
            leds.show(art.LED_SMILE)
            sfx.good()
            this.dirty = true
        }
    }

    draw(c: Image) {
        this.drawFrame(c)
        if (this.state == 0) {
            ui.paraCenter(c, txt.T("Watch the micro:bit LEDs...", "Perhatikan LED micro:bit..."), 26, 24, art.LIGHT, 10)
            for (let r = 0; r < 5; r++)
                for (let k = 0; k < 5; k++) c.fillRect(58 + k * 9, 46 + r * 9, 6, 6, art.PANEL)
        } else if (this.state == 1) {
            ui.centerBig(c, txt.T("NOW!", "SEKARANG!"), 24, art.YELLOW)
            for (let r = 0; r < 5; r++)
                for (let k = 0; k < 5; k++) c.fillRect(58 + k * 9, 46 + r * 9, 6, 6, art.RED)
        } else {
            ui.center(c, txt.T("Your time:", "Masa kamu:"), 30, art.LIGHT)
            ui.centerBig(c, act.seconds(this.lastMs) + " s", 46, art.GREEN)
            let msg = txt.T("Try to be quicker!", "Cuba lebih cepat!")
            if (this.lastMs < 600) msg = txt.T("Super fast!", "Sangat pantas!")
            else if (this.lastMs < 1000) msg = txt.T("Good!", "Bagus!")
            ui.center(c, msg, 72, art.YELLOW)
        }
        this.drawFeedback(c)
    }
}

class CountAct extends Activity {
    round: number
    target: number
    count: number

    constructor(level: number) {
        super(level)
        this.round = 0
        this.target = 3
        this.count = 0
    }

    start() { this.next() }

    next() {
        let t = Math.randomRange(2, this.p2)
        if (t == this.target) t = t == this.p2 ? 2 : t + 1
        this.target = t
        this.count = 0
        leds.show(art.ledCount(0))
        this.dirty = true
    }

    progress(): string { return (this.round + 1) + "/" + this.p1 }
    controls(): string { return txt.T("A: ADD 1  DOWN: TAKE 1  B: CHECK", "A: TAMBAH 1  BAWAH: TOLAK 1  B: SEMAK") }

    update(now: number, dt: number) { this.tickFeedback(now) }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        if (b == act.BTN_A && this.count < 25) {
            this.count++
            sfx.tick()
        } else if ((b == act.BTN_DOWN || b == act.BTN_LEFT) && this.count > 0) {
            this.count--
            sfx.move()
        } else if (b == act.BTN_B) {
            if (this.count == this.target) {
                this.round++
                if (this.round >= this.p1) {
                    this.finish(act.starsFromMistakes(this.mistakes, 1))
                    return
                }
                this.good(txt.T("Yes! That's ", "Ya! Itu ") + this.target + "!")
                this.next()
                return
            }
            this.oops(this.count < this.target ? txt.T("Not enough! Add more.", "Belum cukup! Tambah lagi.")
                : txt.T("Too many! Take some away.", "Terlalu banyak! Tolak sikit."))
        } else return
        leds.show(art.ledCount(this.count))
        this.dirty = true
    }

    draw(c: Image) {
        this.drawFrame(c)
        ui.center(c, txt.T("Make this number:", "Buat nombor ini:"), 18, art.LIGHT)
        ui.centerBig(c, "" + this.target, 30, art.YELLOW)
        // the variable box
        ui.panel(c, 20, 52, 50, 34, art.PANEL)
        ui.print(c, txt.T("count", "kiraan"), 24, 55, art.LIGHT)
        c.print("" + this.count, 45 - (this.count < 10 ? 6 : 12), 66, art.WHITE, ui.BIG)
        // the same count as LED dots
        for (let i = 0; i < 25; i++) {
            const r = Math.idiv(i, 5)
            const k = i % 5
            c.fillRect(92 + k * 9, 50 + r * 8, 6, 5, i < this.count ? art.RED : art.PANEL)
        }
        this.drawFeedback(c)
    }
}

class HoldAct extends Activity {
    round: number
    wantHold: boolean
    down: boolean
    downAt: number
    handled: boolean       // a HOLD that already succeeded while still held
    lastSet: number[]

    constructor(level: number) {
        super(level)
        this.round = 0
        this.wantHold = false
        this.down = false
        this.downAt = 0
        this.handled = false
        this.lastSet = []
    }

    start() { this.next() }

    next() {
        // make sure both kinds come up: alternate with some randomness
        this.wantHold = this.round % 2 == 0 ? Math.randomRange(0, 1) == 1 : !this.wantHold
        leds.show(this.wantHold ? art.LED_NONE : art.LED_A)
        this.dirty = true
    }

    progress(): string { return (this.round + 1) + "/" + this.p1 }
    controls(): string { return txt.T("A: TAP OR HOLD", "A: TEKAN ATAU TAHAN") }

    holdMs(now: number): number { return this.down ? now - this.downAt : 0 }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        if (this.down && !this.handled) {
            const ms = this.holdMs(now)
            // LEDs fill up row by row while A is held
            leds.show(art.ledCount(Math.min(25, Math.idiv(ms * 25, act.HOLD_MS))))
            if (this.wantHold && ms >= act.HOLD_MS) {
                this.handled = true
                this.success()
            }
            this.dirty = true
        }
    }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        const now = game.runtime()
        if (b == act.BTN_A) {
            this.down = true
            this.downAt = now
            this.handled = false
        } else if (b == act.BTN_A_UP && this.down) {
            const ms = now - this.downAt
            this.down = false
            if (this.handled) return
            if (this.wantHold) {
                this.oops(txt.T("Too short! Keep holding until the bar is full.", "Terlalu sekejap! Tahan sampai bar penuh."))
            } else if (ms <= act.TAP_MAX_MS) {
                this.success()
            } else {
                this.oops(txt.T("That was a HOLD! Tap = quick.", "Itu TAHAN! Tekan = cepat."))
            }
            leds.show(this.wantHold ? art.LED_NONE : art.LED_A)
            this.dirty = true
        }
    }

    success() {
        this.round++
        if (this.round >= this.p1) {
            this.finish(act.starsFromMistakes(this.mistakes, 2))
            return
        }
        this.good(txt.T("Well done!", "Syabas!"))
        this.next()
    }

    draw(c: Image) {
        this.drawFrame(c)
        ui.center(c, txt.T("Do this with A:", "Buat ini dengan A:"), 20, art.LIGHT)
        if (this.wantHold) ui.centerBig(c, txt.T("HOLD", "TAHAN"), 34, art.ORANGE)
        else ui.centerBig(c, txt.T("TAP", "TEKAN"), 34, art.SKY)
        // hold meter
        const ms = Math.min(act.HOLD_MS, this.holdMs(game.runtime()))
        ui.panel(c, 20, 62, 120, 14, art.PANEL)
        const w = Math.idiv(ms * 116, act.HOLD_MS)
        if (w > 0) c.fillRect(22, 64, w, 10, ms >= act.HOLD_MS ? art.GREEN : art.YELLOW)
        ui.center(c, this.down ? txt.T("holding...", "menahan...") : "", 80, art.LIGHT)
        this.drawFeedback(c)
    }
}
