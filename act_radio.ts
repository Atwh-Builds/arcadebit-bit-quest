// ============================================================
//  World 6, Radio Island: the radio.
//  SendAct    send Bitty the picture it asks for (a real radio
//             message: friends nearby with BIT:QUEST see it too)
//  GroupAct   tune to Bitty's radio group to hear it
//  DecodeAct  numbers to letters: decode Bitty's secret word
//  SignalAct  find the hidden radio beacon: the signal gets
//             stronger as you get closer
// ============================================================

namespace act {
    export const RADIO_GROUP = 23
    let radioOn = false
    export let friendIcon = -1
    export let friendAt = 0

    /** radio on, and listen for pictures from friends playing level "Send a Message" */
    export function radioStart() {
        if (radioOn) return
        radioOn = true
        radio.setGroup(RADIO_GROUP)
        radio.onReceivedNumber(function (n: number) {
            if (n >= 0 && n < 6) {
                friendIcon = n
                friendAt = game.runtime()
            }
        })
    }

    export function codeWords(): string[] {
        return txt.lang == txt.MS ? ["HAI", "API", "BAS", "IKAN", "BOLA", "MAKAN", "RUMAH", "AWAN"]
            : ["HI", "CAT", "DOG", "SUN", "FUN", "BIG", "RED", "ZOO"]
    }

    /** 3 different choices including `answer`, in a random order */
    export function choices(answer: number, n: number): number[] {
        const o = [answer]
        while (o.length < 3) {
            const v = Math.randomRange(0, n - 1)
            if (o.indexOf(v) < 0) o.push(v)
        }
        const order = act.shuffled(3)
        return [o[order[0]], o[order[1]], o[order[2]]]
    }
}

class SendAct extends Activity {
    round: number
    want: number
    sel: number
    flying: boolean
    flyAt: number

    constructor(level: number) {
        super(level)
        this.round = 0
        this.want = -1
        this.sel = 0
        this.flying = false
        this.flyAt = 0
    }

    start() {
        act.radioStart()
        this.next()
    }

    next() {
        let w = act.pick(0, 5, this.want)
        if (act.testMode) w = (this.round * 2 + 1) % 6
        this.want = w
        this.led(art.ICONS[this.sel])
        this.dirty = true
    }

    progress(): string { return (this.round + 1) + "/" + this.p1 }
    controls(): string { return txt.T("LEFT/RIGHT: PICTURE  A: SEND", "KIRI/KANAN: GAMBAR  A: HANTAR") }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        if (act.friendIcon >= 0 && now - act.friendAt < 4000) this.dirty = true
        if (!this.flying) return
        this.dirty = true
        if (now - this.flyAt < 800) return
        this.flying = false
        if (this.sel == this.want) {
            this.round++
            if (this.round >= this.p1) {
                this.finish(act.starsFromMistakes(this.mistakes, 2))
                return
            }
            this.good(txt.T("Bitty got your ", "Bitty dapat ") + art.iconName(this.sel) + "!")
            this.next()
        } else {
            this.oops(txt.T("Bitty got a ", "Bitty dapat ") + art.iconName(this.sel) + txt.T(". Look again!", ". Lihat lagi!"))
        }
    }

    button(b: number) {
        if (this.flying || (this.feedbackOn() && this.feedback == 2)) return
        if (b == act.BTN_LEFT) this.sel = (this.sel + 5) % 6
        else if (b == act.BTN_RIGHT) this.sel = (this.sel + 1) % 6
        else if (b == act.BTN_A) {
            radio.sendNumber(this.sel)
            sfx.blip()
            this.flying = true
            this.flyAt = game.runtime()
        } else return
        if (b != act.BTN_A) sfx.move()
        this.led(art.ICONS[this.sel])
        this.dirty = true
    }

    draw(c: Image) {
        this.drawFrame(c)
        ui.consoleIcon(c, 6, 15, art.BLUE)
        ui.consoleIcon(c, 114, 15, art.ORANGE)
        const you = txt.T("YOU", "KAMU")
        ui.tiny(c, you, 26 - Math.idiv(ui.tinyWidth(you), 2), 43, art.LIGHT)
        ui.tiny(c, "BITTY", 124, 43, art.LIGHT)
        if (this.flying) {
            const x = 48 + Math.idiv((game.runtime() - this.flyAt) * 58, 800)
            ui.ledGrid(c, x, 24, art.ICONS[this.sel], 2, 2, art.YELLOW, art.BG)
            ui.arc(c, x - 2, 28, 8, 220, 320, art.YELLOW)
        }
        ui.center(c, txt.T("Bitty: send me a ", "Bitty: hantar ") + art.iconName(this.want) + "!", 50, art.WHITE)
        for (let i = 0; i < 6; i++) {
            const x = 6 + i * 25
            ui.panel(c, x, 60, 23, 23, i == this.sel ? art.BLUE : art.PANEL)
            ui.ledGrid(c, x + 2, 62, art.ICONS[i], 3, 4, art.RED, art.BLACK)
        }
        ui.center(c, art.iconName(this.sel), 87, art.YELLOW)
        if (act.friendIcon >= 0 && game.runtime() - act.friendAt < 4000) {
            ui.tiny(c, txt.T("A FRIEND SENT:", "KAWAN HANTAR:"), 4, 100, art.GREEN)
            ui.ledGrid(c, 64, 98, art.ICONS[act.friendIcon], 2, 2, art.GREEN, art.BG)
        }
        this.drawFeedback(c)
    }
}

class GroupAct extends Activity {
    round: number
    target: number
    a: number
    b: number
    group: number

    constructor(level: number) {
        super(level)
        this.round = 0
        this.target = 0
        this.a = 0
        this.b = 0
        this.group = 1
    }

    start() { this.next() }

    next() {
        if (this.round == 1) {
            this.a = Math.randomRange(1, 4)
            this.b = Math.randomRange(1, 4)
            if (act.testMode) { this.a = 2; this.b = 3 }
            this.target = this.a + this.b
        } else {
            let t = act.pick(2, 9, this.target)
            if (act.testMode) t = 4 + this.round * 2
            this.target = t
        }
        this.showLeds()
        this.dirty = true
    }

    /** round 3: the LEDs show the group as dots; else they show your group */
    showLeds() { this.led(art.ledCount(this.round == 2 ? this.target : this.group)) }

    clue(): string {
        if (this.round == 0) return txt.T("Bitty: I'm on group ", "Bitty: Saya di kumpulan ") + this.target + "."
        if (this.round == 1) return txt.T("Bitty: my group is ", "Bitty: kumpulan saya ialah ") + this.a + " + " + this.b + "."
        return txt.T("Bitty: count the LEDs. That's my group!", "Bitty: kira LED. Itulah kumpulan saya!")
    }

    progress(): string { return (this.round + 1) + "/" + this.p1 }
    controls(): string { return txt.T("UP/DOWN: GROUP  A: LISTEN", "ATAS/BAWAH: KUMPULAN  A: DENGAR") }

    update(now: number, dt: number) { this.tickFeedback(now) }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        if (b == act.BTN_UP || b == act.BTN_RIGHT) this.group = this.group % 9 + 1
        else if (b == act.BTN_DOWN || b == act.BTN_LEFT) this.group = (this.group + 7) % 9 + 1
        else if (b == act.BTN_A) {
            if (this.group == this.target) {
                sfx.blip()
                this.round++
                if (this.round >= this.p1) {
                    this.finish(act.starsFromMistakes(this.mistakes, 2))
                    return
                }
                this.good(txt.T("Bitty: Hello! You're on my group!", "Bitty: Hai! Kamu di kumpulan saya!"))
                this.next()
            } else {
                sfx.hiss()
                this.oops(txt.T("Only static... wrong group!", "Bunyi desir sahaja... salah kumpulan!"))
            }
            return
        } else return
        sfx.move()
        this.showLeds()
        this.dirty = true
    }

    draw(c: Image) {
        this.drawFrame(c)
        ui.para(c, this.clue(), 4, 16, 25, art.WHITE, 10)
        ui.print(c, txt.T("Your group:", "Kumpulan kamu:"), 30, 44, art.LIGHT)
        ui.panel(c, 58, 56, 44, 30, art.BLACK)
        c.print("" + this.group, 74, 63, art.YELLOW, ui.BIG)
        ui.arrow(c, 112, 64, 0, 6, art.GREY)
        ui.arrow(c, 112, 80, 2, 6, art.GREY)
        if (this.round == 2) this.drawLedPreview(c, 130, 60)
        this.drawFeedback(c)
    }
}

class DecodeAct extends Activity {
    round: number
    answer: number
    options: number[]
    sel: number
    shown: number         // numbers received so far
    nextAt: number

    constructor(level: number) {
        super(level)
        this.round = 0
        this.answer = -1
        this.options = [0, 1, 2]
        this.sel = 0
        this.shown = 0
        this.nextAt = 0
    }

    start() { this.next() }

    word(): string { return act.codeWords()[this.answer] }

    next() {
        const n = act.codeWords().length
        let a = act.pick(0, n - 1, this.answer)
        if (act.testMode) a = this.round
        this.answer = a
        this.options = act.choices(a, n)
        this.sel = 0
        this.shown = 0
        this.nextAt = game.runtime() + 600
        this.dirty = true
    }

    progress(): string { return (this.round + 1) + "/" + this.p1 }
    controls(): string { return txt.T("UP/DOWN: CHOOSE  A: ANSWER", "ATAS/BAWAH: PILIH  A: JAWAB") }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        if (this.shown < this.word().length && now >= this.nextAt) {
            this.shown++
            this.nextAt = now + 700
            sfx.blip()
            leds.flash(art.LED_NOTE, 200)
            this.dirty = true
        }
    }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        if (b == act.BTN_UP) { this.sel = (this.sel + 2) % 3; sfx.move(); this.dirty = true }
        else if (b == act.BTN_DOWN) { this.sel = (this.sel + 1) % 3; sfx.move(); this.dirty = true }
        else if (b == act.BTN_A && this.shown >= this.word().length) {
            if (this.options[this.sel] == this.answer) {
                this.round++
                if (this.round >= this.p1) {
                    this.finish(act.starsFromMistakes(this.mistakes, 2))
                    return
                }
                this.good(txt.T("Code cracked!", "Kod dipecahkan!"))
                this.next()
            } else this.oops(txt.T("Check each number in the table!", "Semak setiap nombor dalam jadual!"))
        }
    }

    draw(c: Image) {
        this.drawFrame(c)
        const w = this.word()
        const x0 = 80 - w.length * 13
        for (let i = 0; i < w.length; i++) {
            ui.panel(c, x0 + i * 26, 15, 24, 14, i < this.shown ? art.PURPLE : art.PANEL)
            if (i < this.shown) {
                const s = "" + (w.charCodeAt(i) - 64)
                ui.print(c, s, x0 + i * 26 + 12 - s.length * 3, 18, art.WHITE)
            }
        }
        ui.tinyCenter(c, "A1 B2 C3 D4 E5 F6 G7 H8 I9", 33, art.SKY)
        ui.tinyCenter(c, "J10 K11 L12 M13 N14 O15 P16 Q17 R18", 40, art.SKY)
        ui.tinyCenter(c, "S19 T20 U21 V22 W23 X24 Y25 Z26", 47, art.SKY)
        for (let i = 0; i < 3; i++) {
            const y = 56 + i * 17
            const on = i == this.sel
            ui.panel(c, 30, y, 100, 15, on ? art.BLUE : art.PANEL)
            if (on) ui.print(c, ">", 34, y + 4, art.YELLOW)
            ui.center(c, act.codeWords()[this.options[i]], y + 4, art.WHITE)
        }
        this.drawFeedback(c)
    }
}

class SignalAct extends Activity {
    round: number
    tx: number
    ty: number
    px: number
    py: number
    dug: boolean[]
    beepAt: number

    constructor(level: number) {
        super(level)
        this.round = 0
        this.tx = 0
        this.ty = 0
        this.px = 0
        this.py = 0
        this.dug = []
        this.beepAt = 0
    }

    start() { this.next() }

    next() {
        this.px = Math.randomRange(0, 6)
        this.py = Math.randomRange(0, 4)
        let tx = 0
        let ty = 0
        for (let k = 0; k < 50; k++) {
            tx = Math.randomRange(0, 6)
            ty = Math.randomRange(0, 4)
            if (Math.abs(tx - this.px) + Math.abs(ty - this.py) >= 4) break
        }
        if (act.testMode) { this.px = 0; this.py = 0; tx = 5 - this.round; ty = 3 }
        this.tx = tx
        this.ty = ty
        this.dug = []
        for (let i = 0; i < 35; i++) this.dug.push(false)
        this.dirty = true
    }

    dist(): number {
        const dx = this.px - this.tx
        const dy = this.py - this.ty
        return Math.sqrt(dx * dx + dy * dy)
    }

    /** signal strength in dBm, like the radio reports it: about -40 near, -99 far */
    dbm(): number { return Math.max(-99, -42 - Math.round(this.dist() * 9)) }
    bars(): number { return Math.max(1, Math.min(5, Math.idiv(this.dbm() + 105, 12))) }

    progress(): string { return (this.round + 1) + "/" + this.p1 }
    controls(): string { return txt.T("ARROWS: SAIL  A: DIG HERE", "PANAH: BELAYAR  A: GALI DI SINI") }

    update(now: number, dt: number) {
        this.tickFeedback(now)
        this.led(art.ledBars(this.bars()))
        if (now >= this.beepAt) {
            this.beepAt = now + 200 + Math.round(this.dist() * 150)
            sfx.blip()
        }
    }

    button(b: number) {
        if (this.feedbackOn() && this.feedback == 2) return
        if (b == act.BTN_LEFT) this.px = Math.max(0, this.px - 1)
        else if (b == act.BTN_RIGHT) this.px = Math.min(6, this.px + 1)
        else if (b == act.BTN_UP) this.py = Math.max(0, this.py - 1)
        else if (b == act.BTN_DOWN) this.py = Math.min(4, this.py + 1)
        else if (b == act.BTN_A) {
            if (this.px == this.tx && this.py == this.ty) {
                this.round++
                if (this.round >= this.p1) {
                    this.finish(this.mistakes <= 1 ? 3 : (this.mistakes <= 4 ? 2 : 1))
                    return
                }
                this.good(txt.T("Found the beacon!", "Jumpa suar radio!"))
                this.next()
            } else {
                this.dug[this.py * 7 + this.px] = true
                this.oops(txt.T("Nothing here. Follow the signal!", "Tiada apa-apa. Ikut isyarat!"))
            }
            return
        } else return
        sfx.move()
        this.dirty = true
    }

    draw(c: Image) {
        this.drawFrame(c)
        c.fillRect(0, 12, 160, 108, art.DBLUE)
        const x0 = 4
        const y0 = 18
        for (let y = 0; y < 5; y++)
            for (let x = 0; x < 7; x++) {
                c.fillRect(x0 + x * 16, y0 + y * 16, 15, 15, (x + y) % 2 == 0 ? art.GREEN : art.YELLOW)
                if (this.dug[y * 7 + x]) {
                    c.drawLine(x0 + x * 16 + 4, y0 + y * 16 + 4, x0 + x * 16 + 10, y0 + y * 16 + 10, art.BLACK)
                    c.drawLine(x0 + x * 16 + 10, y0 + y * 16 + 4, x0 + x * 16 + 4, y0 + y * 16 + 10, art.BLACK)
                }
            }
        c.drawTransparentImage(art.bitty(art.AVATARS[save.colour(save.slot)]), x0 + this.px * 16, y0 + this.py * 16)
        // the signal meter
        ui.panel(c, 120, 16, 37, 80, art.BLACK)
        const n = this.bars()
        for (let i = 0; i < 5; i++) {
            const h = 6 + i * 8
            c.fillRect(124 + i * 6, 70 - h, 4, h, i < n ? art.GREEN : art.PANEL)
        }
        ui.print(c, "" + this.dbm(), 126, 76, art.WHITE)
        ui.tiny(c, "DBM", 132, 87, art.LIGHT)
        this.drawFeedback(c)
    }
}
