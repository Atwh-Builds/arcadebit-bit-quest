// ============================================================
//  World 5, Magnet Cave: the compass (magnetometer).
//  CompassAct  K_CALIB: set the compass up with one slow turn,
//                       then watch the needle
//              K_NORTH: turn until you face north (needle shown)
//              K_NESW:  face N, E, S and W (letters only)
//  MagnetAct   find a magnet: the field meter fills up
//  The set-up steps and the "get ready" screen come from
//  SensorAct (act_tilt.ts). Headings come from motion.ts.
// ============================================================

namespace act {
    export const FACE_OK = 25          // degrees either side that count as facing
    export const MAGNET_FULL = 250     // raw field change for a full meter (about 375 mG)

    export function compassName(i: number): string {
        if (i == 0) return txt.T("NORTH", "UTARA")
        if (i == 1) return txt.T("EAST", "TIMUR")
        if (i == 2) return txt.T("SOUTH", "SELATAN")
        return txt.T("WEST", "BARAT")
    }

    export function compassLetter(i: number): string {
        return compassName(i).charAt(0)
    }
}

class CompassAct extends SensorAct {
    kind: number
    round: number
    order: number[]
    target: number        // 0..3 (N, E, S, W)
    away: boolean         // K_NORTH: turned away from north first
    hold: number
    startAt: number
    late: boolean

    constructor(level: number) {
        super(level)
        this.kind = levels.KIND[level]
        this.round = 0
        this.order = [0, 1, 2, 3]
        this.target = 0
        this.away = false
        this.hold = 0
        this.startAt = 0
        this.late = false
    }

    needSpin(): boolean { return this.kind == levels.K_CALIB || (motion.real && !motion.compassReady) }
    usesCompass(): boolean { return true }

    readyText(): string {
        if (this.kind == levels.K_CALIB) return txt.T("Your compass is ready! Press A to see it work.", "Kompas kamu sudah sedia! Tekan A untuk lihat.")
        return motion.real ? txt.T("Hold your ARCADE:BIT flat, screen up, away from metal. Press A.", "Pegang ARCADE:BIT rata, skrin ke atas, jauh dari logam. Tekan A.")
            : txt.T("No compass here: hold LEFT or RIGHT to turn around. Press A to start.", "Tiada kompas: tahan KIRI atau KANAN untuk berpusing. Tekan A untuk mula.")
    }

    begin() {
        this.round = 0
        this.order = act.shuffled(4)
        this.next()
    }

    next() {
        this.target = this.kind == levels.K_NESW ? this.order[this.round % 4] : 0
        this.away = this.kind != levels.K_NORTH
        this.hold = 0
        this.startAt = game.runtime()
        this.late = false
    }

    rounds(): number { return this.kind == levels.K_CALIB ? 1 : this.p1 }
    playProgress(): string { return this.kind == levels.K_CALIB ? "" : (this.round + 1) + "/" + this.p1 }
    playControls(): string {
        if (this.kind == levels.K_CALIB) return txt.T("TURN AROUND  A: DONE", "BERPUSING  A: SIAP")
        return motion.real ? txt.T("TURN YOURSELF AROUND", "PUSINGKAN BADAN KAMU") : txt.T("LEFT/RIGHT: TURN", "KIRI/KANAN: PUSING")
    }

    buttonPlay(b: number) {
        if (this.kind == levels.K_CALIB && b == act.BTN_A) this.finish(3)
    }

    play(now: number, dt: number) {
        this.dirty = true
        // the LEDs point north, like a real compass needle
        this.led(art.ledNeedle(360 - motion.heading))
        if (this.kind == levels.K_CALIB || this.feedbackOn()) return
        const err = Math.abs(motion.diff(motion.heading, this.target * 90))
        if (!this.away) {
            if (err > 90) { this.away = true; sfx.tick() }
            return
        }
        if (!this.late && now - this.startAt > 30000) {
            this.late = true
            this.mistakes++
        }
        if (err <= act.FACE_OK) {
            this.hold += dt
            if (this.hold >= 1000) {
                this.round++
                if (this.round >= this.p1) {
                    this.finish(act.starsFromMistakes(this.mistakes, 2))
                    return
                }
                this.good(txt.T("You face ", "Kamu menghadap ") + act.compassName(this.target) + "!")
                this.next()
            }
        } else this.hold = 0
    }

    drawPlay(c: Image) {
        this.drawFrame(c)
        const cx = 80
        const cy = 68
        const north = 360 - motion.heading       // where north is on screen
        c.fillCircle(cx, cy, 36, art.PANEL)
        c.drawCircle(cx, cy, 36, art.LIGHT)
        c.drawLine(cx, cy - 44, cx, cy - 38, art.YELLOW)       // the way you face
        if (this.kind == levels.K_NESW) {
            for (let i = 0; i < 4; i++) {
                const p = ui.around(cx, cy, north + i * 90, 28)
                const l = act.compassLetter(i)
                ui.print(c, l, p[0] - 2, p[1] - 4, i == 0 ? art.RED : art.WHITE)
            }
            ui.print(c, txt.T("Face:", "Hadap:"), 4, 16, art.LIGHT)
            ui.print(c, act.compassName(this.target), 4, 26, art.YELLOW)
        } else {
            ui.needle(c, cx, cy, north, 28)
            const p = ui.around(cx, cy, north, 34)
            ui.print(c, act.compassLetter(0), p[0] - 2, p[1] - 4, art.RED)
            let s = txt.T("Watch the needle!", "Lihat jarumnya!")
            if (this.kind == levels.K_NORTH)
                s = this.away ? txt.T("Face NORTH", "Hadap UTARA") : txt.T("Turn away first", "Pusing ke arah lain dulu")
            ui.print(c, s, 4, 16, this.away || this.kind == levels.K_CALIB ? art.YELLOW : art.SKY)
        }
        if (this.hold > 0) c.fillRect(20, 108, Math.idiv(Math.min(1000, this.hold) * 120, 1000), 3, art.GREEN)
        this.drawFeedback(c)
    }
}

class MagnetAct extends SensorAct {
    round: number
    base: number
    near: boolean         // brought close, now take it away
    hold: number
    skip: number
    level_: number        // 0..100

    constructor(level: number) {
        super(level)
        this.round = 0
        this.base = 0
        this.near = false
        this.hold = 0
        this.skip = 0
        this.level_ = 0
    }

    usesCompass(): boolean { return true }

    readyText(): string {
        return motion.real ? txt.T("Find a magnet (a fridge magnet is great). Keep it away for now and press A.", "Cari magnet (magnet peti sejuk pun boleh). Jauhkan dulu dan tekan A.")
            : txt.T("No compass here: hold UP to bring a pretend magnet close. Press A to start.", "Tiada kompas: tahan ATAS untuk dekatkan magnet olok-olok. Tekan A untuk mula.")
    }

    begin() {
        this.base = motion.field
        this.round = 0
        this.near = false
        this.hold = 0
    }

    playProgress(): string { return (this.round + 1) + "/" + this.p1 }
    playControls(): string { return txt.T("HOLD B: NO MAGNET? SKIP", "TAHAN B: TIADA MAGNET? LANGKAU") }

    play(now: number, dt: number) {
        const lv = Math.min(100, Math.idiv(Math.abs(motion.field - this.base) * 100, act.MAGNET_FULL))
        if (lv != this.level_) { this.level_ = lv; this.dirty = true }
        this.led(art.ledBars(Math.idiv(lv * 5 + 99, 100)))
        // no magnet at hand: hold B for 2 seconds
        if (controller.B.isPressed()) {
            this.skip += dt
            this.dirty = true
            if (this.skip >= 2000) { this.finish(1); return }
        } else this.skip = 0
        if (this.feedbackOn()) return
        if (!this.near) {
            if (lv >= 100) {
                this.hold += dt
                if (this.hold >= 400) {
                    this.near = true
                    this.hold = 0
                    sfx.good()
                    this.dirty = true
                }
            } else this.hold = 0
        } else if (lv < 30) {
            this.round++
            if (this.round >= this.p1) {
                this.finish(3)
                return
            }
            this.near = false
            this.good(txt.T("The sensor felt the magnet!", "Sensor rasa magnet itu!"))
        }
    }

    drawPlay(c: Image) {
        this.drawFrame(c)
        ui.para(c, this.near ? txt.T("Now take it away again.", "Sekarang jauhkan semula.")
            : txt.T("Bring the magnet close to your ARCADE:BIT.", "Dekatkan magnet pada ARCADE:BIT kamu."), 4, 16, 18, art.WHITE, 10)
        // the meter
        ui.panel(c, 120, 16, 30, 92, art.BLACK)
        const h = Math.idiv(this.level_ * 86, 100)
        c.fillRect(123, 105 - h, 24, h, this.level_ >= 100 ? art.GREEN : (this.level_ >= 30 ? art.YELLOW : art.SKY))
        // a horseshoe magnet
        c.fillRect(40, 60, 8, 34, art.RED)
        c.fillRect(70, 60, 8, 34, art.BLUE)
        c.fillRect(40, 86, 38, 8, art.GREY)
        c.fillRect(40, 60, 8, 6, art.WHITE)
        c.fillRect(70, 60, 8, 6, art.WHITE)
        if (this.skip > 0) ui.center(c, txt.T("Skipping...", "Melangkau..."), 100, art.ORANGE)
        this.drawFeedback(c)
    }
}
