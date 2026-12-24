// ============================================================
//  World 4, Tilt Mountain: the accelerometer.
//  SensorAct   the shared part of every motion and compass level:
//              1. teach the console which way is right and away
//                 (first time only, see motion.ts)
//              2. one slow turn for the compass (Magnet Cave)
//              3. "hold it the way you like and press A"
//              4. the activity itself: begin(), play(), drawPlay()
//  TiltDirAct  tilt the way the arrow shows
//  BubbleAct   a spirit level: move the bubble into the ring
//  MazeAct     roll the ball through a maze
//  ShakeAct    shake it a number of times
//  CatchAct    tilt the basket under the falling stars
//  No sensor (the simulator): the arrow buttons tilt, A shakes.
// ============================================================

namespace act {
    export const TILT_ON = 300          // milli-g: counts as tilted
    export const TILT_LEVEL = 150       // milli-g: counts as level again
    export const MAZES = [
        [
            "S.....#....",
            "#####.#.##.",
            "......#..#.",
            ".######.##.",
            "........#..",
            "#######.#.#",
            "G.......#.."
        ],
        [
            "S#.......#G",
            ".#.#####.#.",
            ".#.#...#.#.",
            ".#.#.#.#.#.",
            ".#...#.#...",
            ".#####.###.",
            "..........."
        ]
    ]
    export const SHAKES = [4, 6, 8]
    /** bubble level targets (screen x, y) */
    export const BUBBLE_AT = [80, 64, 110, 64, 80, 44]

    export function clampTilt(v: number, max: number): number {
        return Math.max(-max, Math.min(max, v))
    }

    /** the way the console is tilted: 0 away (ball rolls up), 1 right,
     *  2 towards you (ball rolls down), 3 left, -1 about level */
    export function tiltDir(min: number): number {
        const r = motion.right
        const f = motion.fwd
        if (Math.max(Math.abs(r), Math.abs(f)) < min) return -1
        if (Math.abs(r) > Math.abs(f)) return r > 0 ? 1 : 3
        return f > 0 ? 0 : 2
    }

    export function dirName(d: number): string {
        if (d == 0) return txt.T("UP", "ATAS")
        if (d == 1) return txt.T("RIGHT", "KANAN")
        if (d == 2) return txt.T("DOWN", "BAWAH")
        return txt.T("LEFT", "KIRI")
    }
}

class SensorAct extends Activity {
    phase: number         // 0 tilt set-up, 1 compass turn, 2 get ready, 3 play
    cal: number           // set-up step 0..2
    calErr: boolean
    // compass turn: raw field readings and gravity added up
    mx: number[]
    my: number[]
    mz: number[]
    gsum: number[]
    sectors: boolean[]
    covered: number
    sampleAt: number
    checkAt: number

    constructor(level: number) {
        super(level)
        this.phase = 2
        this.cal = 0
        this.calErr = false
        this.mx = []
        this.my = []
        this.mz = []
        this.gsum = [0, 0, 0]
        this.sectors = []
        this.covered = 0
        this.sampleAt = 0
        this.checkAt = 0
    }

    // ----- to override -----
    forceCal(): boolean { return false }
    needSpin(): boolean { return false }
    usesCompass(): boolean { return false }
    readyText(): string {
        return motion.real ? txt.T("Hold your ARCADE:BIT the way you like to play. Keep it still and press A.",
            "Pegang ARCADE:BIT macam kamu suka main. Jangan gerak dan tekan A.")
            : txt.T("No motion sensor here: the arrow buttons tilt it. Press A to start.",
                "Tiada sensor gerakan: butang panah akan condongkannya. Tekan A untuk mula.")
    }
    begin() { }
    play(now: number, dt: number) { }
    drawPlay(c: Image) { }
    buttonPlay(b: number) { }
    playProgress(): string { return "" }
    playControls(): string { return "" }

    // ----- shared -----
    start() {
        this.cal = 0
        if (motion.real && (!motion.calibrated || this.forceCal())) {
            this.phase = 0
            this.led(art.LED_QUESTION)
        } else this.afterCal()
        this.dirty = true
    }

    afterCal() {
        if (this.needSpin()) this.startSpin()
        else this.getReady()
    }

    getReady() {
        this.phase = 2
        this.led(art.LED_SMILE)
        this.dirty = true
    }

    startSpin() {
        this.phase = 1
        this.mx = []
        this.my = []
        this.mz = []
        this.gsum = [0, 0, 0]
        this.sectors = []
        for (let i = 0; i < 12; i++) this.sectors.push(false)
        this.covered = 0
        this.led(art.ledCount(0))
        this.dirty = true
    }

    progress(): string { return this.phase == 3 ? this.playProgress() : "" }
    controls(): string {
        if (this.phase == 3) return this.playControls()
        if (this.phase == 1) return motion.real ? txt.T("TURN IT SLOWLY ALL THE WAY ROUND", "PUSING PERLAHAN SATU PUSINGAN")
            : txt.T("HOLD LEFT OR RIGHT TO TURN", "TAHAN KIRI ATAU KANAN UNTUK PUSING")
        return txt.T("A: OK", "A: OK")
    }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        motion.update(dt)
        if (this.usesCompass() || this.phase == 1) motion.compassUpdate(dt)
        if (this.phase == 1) this.spin(now)
        else if (this.phase == 3) this.play(now, dt)
    }

    spin(now: number) {
        if (now >= this.sampleAt) {
            this.sampleAt = now + 50
            const m = motion.rawField()
            const g = motion.gravity()
            this.mx.push(m[0])
            this.my.push(m[1])
            this.mz.push(m[2])
            for (let i = 0; i < 3; i++) this.gsum[i] += g[i]
            if (this.mx.length > 800) { this.mx.shift(); this.my.shift(); this.mz.shift() }
        }
        if (now < this.checkAt) return
        this.checkAt = now + 400
        // lying flat, the readings make a circle: find its middle, and which twelfths of it we've seen
        motion.compassFrame(this.gsum)
        const n = this.mx.length
        const pr: number[] = []
        const pf: number[] = []
        let r0 = 99999
        let r1 = -99999
        let f0 = 99999
        let f1 = -99999
        for (let i = 0; i < n; i++) {
            const p = motion.project([this.mx[i], this.my[i], this.mz[i]])
            pr.push(p[0])
            pf.push(p[1])
            r0 = Math.min(r0, p[0]); r1 = Math.max(r1, p[0])
            f0 = Math.min(f0, p[1]); f1 = Math.max(f1, p[1])
        }
        const cr = (r0 + r1) / 2
        const cf = (f0 + f1) / 2
        for (let i = 0; i < 12; i++) this.sectors[i] = false
        for (let i = 0; i < n; i++) {
            let a = Math.atan2(pr[i] - cr, pf[i] - cf) * 180 / Math.PI
            if (a < 0) a += 360
            this.sectors[Math.min(11, Math.idiv(Math.floor(a), 30))] = true
        }
        let k = 0
        for (let i = 0; i < 12; i++) if (this.sectors[i]) k++
        if (k != this.covered) { this.covered = k; this.dirty = true }
        this.led(art.ledCount(Math.idiv(k * 25, 12)))
        if (k == 12 && r1 - r0 > 120 && f1 - f0 > 120) {
            motion.setCompassCentre(cr, cf)
            sfx.good()
            this.getReady()
        }
    }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        if (this.phase == 0) {
            if (b != act.BTN_A) return
            if (motion.calStep(this.cal)) {
                sfx.select()
                this.calErr = false
                this.cal++
                if (this.cal >= 3) this.afterCal()
            } else {
                sfx.bad()
                this.calErr = true
            }
            this.dirty = true
        } else if (this.phase == 2) {
            if (b != act.BTN_A) return
            motion.zero()
            sfx.select()
            this.phase = 3
            this.begin()
            this.dirty = true
        } else if (this.phase == 3) this.buttonPlay(b)
    }

    draw(c: Image) {
        if (this.phase == 3) { this.drawPlay(c); return }
        this.drawFrame(c)
        if (this.phase == 0) {
            ui.center(c, txt.T("Set-up, step ", "Persediaan, langkah ") + (this.cal + 1) + "/3", 16, art.YELLOW)
            let s = txt.T("Hold your ARCADE:BIT the way you like to play. Keep it still and press A.",
                "Pegang ARCADE:BIT macam kamu suka main. Jangan gerak dan tekan A.")
            if (this.cal == 1) s = txt.T("Now tilt it to the RIGHT (right side down) and press A.", "Sekarang condongkan ke KANAN (sisi kanan turun) dan tekan A.")
            else if (this.cal == 2) s = txt.T("Hold it still again, then tilt the TOP AWAY from you and press A.", "Pegang semula, kemudian condongkan bahagian ATAS menjauhi kamu dan tekan A.")
            ui.para(c, s, 6, 28, 25, art.WHITE, 10)
            ui.consoleIcon(c, 60, 80, art.BLUE)
            if (this.cal == 1) ui.arrow(c, 118, 92, 1, 9, art.YELLOW)
            else if (this.cal == 2) ui.arrow(c, 80, 72, 0, 7, art.YELLOW)
            if (this.calErr) ui.center(c, txt.T("Tilt it a bit more!", "Condong lagi sikit!"), 110, art.RED)
        } else if (this.phase == 1) {
            ui.para(c, motion.real ? txt.T("Lay it flat on a table. Turn it slowly all the way round.", "Letak rata di atas meja. Pusing perlahan-lahan satu pusingan.")
                : txt.T("Hold LEFT or RIGHT to turn it all the way round.", "Tahan KIRI atau KANAN untuk pusing satu pusingan."), 6, 16, 25, art.WHITE, 10)
            for (let i = 0; i < 12; i++) {
                const p = ui.around(80, 76, i * 30 + 15, 24)
                c.fillCircle(p[0], p[1], 5, this.sectors[i] ? art.GREEN : art.PANEL)
            }
            ui.consoleIcon(c, 60, 63, art.BLUE)
        } else {
            ui.para(c, this.readyText(), 6, 20, 25, art.WHITE, 10)
            ui.consoleIcon(c, 60, 78, art.BLUE)
            ui.center(c, txt.T("A: START", "A: MULA"), 108, art.GREEN)
        }
        this.drawFeedback(c)
    }

    /** tilt as a position: x, y around (cx, cy), up to rx, ry px */
    ballX(cx: number, rx: number): number { return cx + Math.idiv(act.clampTilt(motion.right, 500) * rx, 500) }
    ballY(cy: number, ry: number): number { return cy - Math.idiv(act.clampTilt(motion.fwd, 500) * ry, 500) }
}

class TiltDirAct extends SensorAct {
    round: number
    dir: number
    hold: number
    wrong: number
    centre: boolean       // waiting for the console to be level again

    constructor(level: number) {
        super(level)
        this.round = 0
        this.dir = -1
        this.hold = 0
        this.wrong = 0
        this.centre = true
    }

    forceCal(): boolean { return this.p2 == 1 }

    begin() {
        this.round = 0
        this.next()
    }

    next() {
        let d = act.pick(0, 3, this.dir)
        if (act.testMode) d = this.round % 4
        this.dir = d
        this.hold = 0
        this.wrong = 0
        this.centre = true
        this.led(art.LED_ARROWS[d])
    }

    playProgress(): string { return (this.round + 1) + "/" + this.p1 }
    playControls(): string { return motion.real ? txt.T("TILT THE WAY THE ARROW SHOWS", "CONDONG IKUT ANAK PANAH") : txt.T("ARROWS: TILT", "PANAH: CONDONG") }

    play(now: number, dt: number) {
        this.dirty = true
        if (this.feedbackOn()) return
        if (this.centre) {
            if (act.tiltDir(act.TILT_LEVEL) < 0) this.centre = false
            return
        }
        const d = act.tiltDir(act.TILT_ON)
        if (d == this.dir) {
            this.hold += dt
            if (this.hold >= 400) {
                this.round++
                if (this.round >= this.p1) {
                    this.finish(act.starsFromMistakes(this.mistakes, 2))
                    return
                }
                this.good(txt.T("Yes! The ball rolled ", "Ya! Bola bergolek ke ") + act.dirName(this.dir) + "!")
                this.next()
            }
        } else this.hold = 0
        if (d >= 0 && d != this.dir) {
            this.wrong += dt
            if (this.wrong >= 700) {
                this.oops(txt.T("Other way! Follow the arrow.", "Arah lain! Ikut anak panah."))
                this.wrong = 0
                this.centre = true
            }
        } else this.wrong = 0
    }

    drawPlay(c: Image) {
        this.drawFrame(c)
        ui.panel(c, 30, 20, 100, 88, art.PANEL)
        // the target edge
        if (this.dir == 0) c.fillRect(34, 22, 92, 4, art.YELLOW)
        else if (this.dir == 2) c.fillRect(34, 102, 92, 4, art.YELLOW)
        else if (this.dir == 1) c.fillRect(124, 24, 4, 80, art.YELLOW)
        else c.fillRect(32, 24, 4, 80, art.YELLOW)
        ui.arrow(c, 80, 64, this.dir, 14, art.DBLUE)
        c.fillCircle(this.ballX(80, 42), this.ballY(64, 36), 6, art.ORANGE)
        if (this.centre && !this.feedbackOn()) ui.center(c, txt.T("Back to the middle", "Kembali ke tengah"), 32, art.WHITE)
        this.drawFeedback(c)
    }
}

class BubbleAct extends SensorAct {
    round: number
    tx: number
    ty: number
    inZone: number
    startAt: number
    late: boolean

    constructor(level: number) {
        super(level)
        this.round = 0
        this.tx = 80
        this.ty = 64
        this.inZone = 0
        this.startAt = 0
        this.late = false
    }

    begin() {
        this.round = 0
        this.next()
    }

    next() {
        const i = this.round % 3
        this.tx = act.BUBBLE_AT[i * 2]
        this.ty = act.BUBBLE_AT[i * 2 + 1]
        this.inZone = 0
        this.startAt = game.runtime()
        this.late = false
    }

    // a bubble floats to the HIGH side: the opposite way to a ball
    bx(): number { return 80 - Math.idiv(act.clampTilt(motion.right, 500) * 44, 500) }
    by(): number { return 64 + Math.idiv(act.clampTilt(motion.fwd, 500) * 32, 500) }

    playProgress(): string { return (this.round + 1) + "/" + this.p1 }
    playControls(): string { return motion.real ? txt.T("TILT TO MOVE THE BUBBLE", "CONDONG UNTUK GERAK GELEMBUNG") : txt.T("ARROWS: TILT", "PANAH: CONDONG") }

    play(now: number, dt: number) {
        this.dirty = true
        const x = this.bx()
        const y = this.by()
        const lx = Math.max(0, Math.min(4, Math.idiv(x - 36 + 11, 22)))
        const ly = Math.max(0, Math.min(4, Math.idiv(y - 32 + 8, 16)))
        this.led(art.ledDot(lx, ly))
        if (this.feedbackOn()) return
        const dx = x - this.tx
        const dy = y - this.ty
        if (dx * dx + dy * dy <= 64) this.inZone += dt
        else this.inZone = Math.max(0, this.inZone - Math.idiv(dt, 2))
        if (!this.late && now - this.startAt > 20000) {
            this.late = true
            this.mistakes++
        }
        if (this.inZone >= 1500) {
            this.round++
            if (this.round >= this.p1) {
                this.finish(act.starsFromMistakes(this.mistakes, 2))
                return
            }
            this.good(txt.T("Steady! Well done!", "Stabil! Bagus!"))
            this.next()
        }
    }

    drawPlay(c: Image) {
        this.drawFrame(c)
        c.fillCircle(80, 64, 46, art.GREEN)
        c.fillCircle(80, 64, 43, art.SKY)
        c.drawLine(36, 64, 124, 64, art.DBLUE)
        c.drawLine(80, 22, 80, 106, art.DBLUE)
        c.drawCircle(this.tx, this.ty, 9, art.YELLOW)
        c.drawCircle(this.tx, this.ty, 10, art.YELLOW)
        c.fillCircle(this.bx(), this.by(), 5, art.WHITE)
        // hold meter
        const w = Math.min(100, Math.idiv(this.inZone * 100, 1500))
        c.fillRect(4, 108, Math.idiv(w * 152, 100), 4, art.YELLOW)
        this.drawFeedback(c)
    }
}

class MazeAct extends SensorAct {
    maze: number
    px: number
    py: number
    moveAt: number
    startAt: number
    late: boolean

    constructor(level: number) {
        super(level)
        this.maze = 0
        this.px = 0
        this.py = 0
        this.moveAt = 0
        this.startAt = 0
        this.late = false
    }

    begin() {
        this.maze = 0
        this.load()
    }

    cell(x: number, y: number): string {
        if (x < 0 || y < 0 || x > 10 || y > 6) return "#"
        return act.MAZES[this.maze][y].charAt(x)
    }

    load() {
        for (let y = 0; y < 7; y++)
            for (let x = 0; x < 11; x++)
                if (this.cell(x, y) == "S") { this.px = x; this.py = y }
        this.startAt = game.runtime()
        this.late = false
    }

    playProgress(): string { return (this.maze + 1) + "/" + this.p1 }
    playControls(): string { return motion.real ? txt.T("TILT TO ROLL THE BALL TO THE STAR", "CONDONG, GOLEK BOLA KE BINTANG") : txt.T("ARROWS: TILT", "PANAH: CONDONG") }

    play(now: number, dt: number) {
        if (this.feedbackOn()) return
        const d = act.tiltDir(250)
        this.led(d >= 0 ? art.LED_ARROWS[d] : art.LED_NONE)
        if (!this.late && now - this.startAt > 60000) {
            this.late = true
            this.mistakes++
        }
        if (d < 0 || now < this.moveAt) return
        const nx = this.px + (d == 1 ? 1 : (d == 3 ? -1 : 0))
        const ny = this.py + (d == 2 ? 1 : (d == 0 ? -1 : 0))
        if (this.cell(nx, ny) == "#") { this.moveAt = now + 80; return }
        this.px = nx
        this.py = ny
        this.moveAt = now + 200
        this.dirty = true
        if (this.cell(nx, ny) == "G") {
            this.maze++
            if (this.maze >= this.p1) {
                this.finish(act.starsFromMistakes(this.mistakes, 1))
                return
            }
            this.good(txt.T("Out of the maze!", "Keluar dari sesat!"))
            this.load()
        }
    }

    drawPlay(c: Image) {
        this.drawFrame(c)
        const x0 = 3
        const y0 = 16
        for (let y = 0; y < 7; y++)
            for (let x = 0; x < 11; x++) {
                const ch = this.cell(x, y)
                c.fillRect(x0 + x * 14, y0 + y * 14, 14, 14, ch == "#" ? art.DBLUE : art.PANEL)
                if (ch == "G") c.drawTransparentImage(art.STAR, x0 + x * 14 + 3, y0 + y * 14 + 3)
            }
        c.fillCircle(x0 + this.px * 14 + 7, y0 + this.py * 14 + 7, 5, art.ORANGE)
        this.drawFeedback(c)
    }
}

class ShakeAct extends SensorAct {
    round: number
    base: number
    count: number
    until: number

    constructor(level: number) {
        super(level)
        this.round = 0
        this.base = 0
        this.count = 0
        this.until = 0
    }

    target(): number { return act.SHAKES[Math.min(this.round, act.SHAKES.length - 1)] }

    readyText(): string {
        return motion.real ? txt.T("Hold your ARCADE:BIT tight with both hands. Press A to start.", "Pegang ARCADE:BIT kuat-kuat dengan dua tangan. Tekan A untuk mula.")
            : txt.T("No motion sensor here: press A to shake. Press A to start.", "Tiada sensor gerakan: tekan A untuk goncang. Tekan A untuk mula.")
    }

    begin() {
        this.round = 0
        this.next()
    }

    next() {
        this.base = motion.shakes
        this.count = 0
        this.until = game.runtime() + 15000
        this.led(art.ledCount(0))
    }

    playProgress(): string { return (this.round + 1) + "/" + this.p1 }
    playControls(): string { return motion.real ? txt.T("SHAKE IT!", "GONCANG!") : txt.T("A: SHAKE", "A: GONCANG") }

    buttonPlay(b: number) {
        if (!motion.real && b == act.BTN_A) motion.fakeShake()
    }

    play(now: number, dt: number) {
        if (this.feedbackOn()) {
            this.until = now + 15000
            this.base = motion.shakes
            return
        }
        const n = motion.shakes - this.base
        if (n != this.count) {
            this.count = n
            sfx.tick()
            this.led(art.ledCount(Math.min(25, n * 3)))
            this.dirty = true
        }
        if (n >= this.target()) {
            this.round++
            if (this.round >= this.p1) {
                this.finish(act.starsFromMistakes(this.mistakes, 2))
                return
            }
            this.good(txt.T("Shaken! The sensor felt it!", "Bergoncang! Sensor rasa!"))
            this.next()
        } else if (now > this.until) {
            this.oops(txt.T("Time's up! Shake a bit faster.", "Masa tamat! Goncang lebih laju."))
            this.next()
        }
        this.dirty = true
    }

    drawPlay(c: Image) {
        this.drawFrame(c)
        ui.center(c, txt.T("Shake it ", "Goncang ") + this.target() + txt.T(" times!", " kali!"), 18, art.LIGHT)
        ui.consoleIcon(c, 60, 34, art.BLUE)
        for (let i = 0; i < 3; i++) {
            c.drawLine(52 - i * 4, 38 + i * 5, 48 - i * 4, 42 + i * 5, art.YELLOW)
            c.drawLine(108 + i * 4, 38 + i * 5, 112 + i * 4, 42 + i * 5, art.YELLOW)
        }
        ui.centerBig(c, this.count + "/" + this.target(), 66, art.YELLOW)
        const left = Math.max(0, this.until - game.runtime())
        c.fillRect(20, 88, Math.idiv(left * 120, 15000), 4, art.GREEN)
        this.drawFeedback(c)
    }
}

class CatchAct extends SensorAct {
    caught: number
    missed: number
    sx: number
    sy: number
    bx: number
    falling: boolean
    nextAt: number

    constructor(level: number) {
        super(level)
        this.caught = 0
        this.missed = 0
        this.sx = 80
        this.sy = 16
        this.bx = 80
        this.falling = false
        this.nextAt = 0
    }

    begin() {
        this.caught = 0
        this.missed = 0
        this.bx = 80
        this.spawn()
    }

    spawn() {
        this.sx = Math.randomRange(16, 144)
        if (act.testMode) this.sx = 30 + (this.caught * 37) % 100
        this.sy = 16
        this.falling = true
    }

    playProgress(): string { return this.caught + "/" + this.p1 }
    playControls(): string { return motion.real ? txt.T("TILT LEFT AND RIGHT TO CATCH", "CONDONG KIRI KANAN UNTUK TANGKAP") : txt.T("LEFT/RIGHT: TILT", "KIRI/KANAN: CONDONG") }

    play(now: number, dt: number) {
        this.dirty = true
        const t = 80 + Math.idiv(act.clampTilt(motion.right, 450) * 66, 450)
        this.bx += (t - this.bx) * 0.3
        const bx = Math.round(this.bx)
        if (this.falling) {
            this.sy += dt * 0.03
            if (this.sy >= 100) {
                this.falling = false
                this.nextAt = now + 500
                if (Math.abs(this.sx - bx) <= 15) {
                    this.caught++
                    sfx.star()
                    leds.flash(art.LED_STAR, 300)
                } else {
                    this.missed++
                    this.mistakes++
                    sfx.bad()
                }
            }
        } else if (now >= this.nextAt) {
            if (this.caught >= this.p1) {
                this.finish(this.missed <= 1 ? 3 : (this.missed <= 4 ? 2 : 1))
                return
            }
            this.spawn()
        }
        // LEDs: the star falling, the basket on the bottom row
        let s = ""
        const sc = Math.max(0, Math.min(4, Math.idiv(this.sx - 8, 30)))
        const sr = Math.max(0, Math.min(3, Math.idiv(Math.round(this.sy) - 16, 22)))
        const bc = Math.max(0, Math.min(4, Math.idiv(bx - 8, 30)))
        for (let i = 0; i < 25; i++) {
            const r = Math.idiv(i, 5)
            const k = i % 5
            s = s + ((this.falling && r == sr && k == sc) || (r == 4 && k == bc) ? "#" : ".")
        }
        this.led(s)
    }

    drawPlay(c: Image) {
        this.drawFrame(c)
        c.fillRect(0, 12, 160, 100, art.DBLUE)
        if (this.falling) c.drawTransparentImage(art.STAR, this.sx - 3, Math.round(this.sy) - 3)
        const bx = Math.round(this.bx)
        c.fillRect(bx - 14, 102, 28, 8, art.ORANGE)
        c.fillRect(bx - 14, 98, 3, 4, art.ORANGE)
        c.fillRect(bx + 11, 98, 3, 4, art.ORANGE)
        ui.print(c, txt.T("missed ", "terlepas ") + this.missed, 4, 15, art.LIGHT)
        this.drawFeedback(c)
    }
}
