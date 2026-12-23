// ============================================================
//  Activities: the hands-on part of each level.
//  Every activity extends Activity, gets the buttons through
//  button(), is updated every frame and redraws the canvas when
//  `dirty` is set. It calls finish(stars) when the player is done.
// ============================================================

namespace act {
    // buttons, as routed by app.ts
    export const BTN_A = 1
    export const BTN_B = 2
    export const BTN_UP = 3
    export const BTN_DOWN = 4
    export const BTN_LEFT = 5
    export const BTN_RIGHT = 6
    export const BTN_A_UP = 8
    export const BTN_B_UP = 9

    export const FEEDBACK_MS = 700
    /** simulator tests only (tests/sim-hooks.ts): predictable prompts and quiz order */
    export let testMode = false

    /** 3 stars with no mistakes, 2 stars up to `two` mistakes, else 1 */
    export function starsFromMistakes(m: number, two: number): number {
        if (m == 0) return 3
        if (m <= two) return 2
        return 1
    }

    /** milliseconds as seconds with two decimals, e.g. 420 -> "0.42" */
    export function seconds(ms: number): string {
        const cs = Math.idiv(ms + 5, 10)
        const frac = cs % 100
        return Math.idiv(cs, 100) + "." + (frac < 10 ? "0" : "") + frac
    }

    export function make(L: number): Activity {
        const k = levels.KIND[L]
        if (k == levels.K_REACT) return new ReactAct(L)
        if (k == levels.K_COUNT) return new CountAct(L)
        if (k == levels.K_HOLD) return new HoldAct(L)
        return new PressAct(L)
    }
}

class Activity {
    level: number
    p1: number
    p2: number
    done: boolean
    stars: number
    dirty: boolean
    mistakes: number
    feedback: number            // 0 none, 1 good, 2 oops
    feedbackText: string
    feedbackUntil: number

    constructor(level: number) {
        this.level = level
        this.p1 = levels.P1[level]
        this.p2 = levels.P2[level]
        this.done = false
        this.stars = 0
        this.dirty = true
        this.mistakes = 0
        this.feedback = 0
        this.feedbackText = ""
        this.feedbackUntil = 0
    }

    // ----- to override -----
    start() { }
    update(now: number, dt: number) { }
    draw(c: Image) { }
    button(b: number) { }
    progress(): string { return "" }
    controls(): string { return "" }

    // ----- shared -----
    finish(stars: number) {
        this.done = true
        this.stars = Math.max(1, Math.min(3, stars))
    }

    good(text: string) {
        sfx.good()
        leds.flash(art.LED_TICK, 500)
        this.feedback = 1
        this.feedbackText = text
        this.feedbackUntil = game.runtime() + act.FEEDBACK_MS
        this.dirty = true
    }

    oops(text: string) {
        sfx.bad()
        leds.flash(art.LED_CROSS, 500)
        this.mistakes++
        this.feedback = 2
        this.feedbackText = text
        this.feedbackUntil = game.runtime() + act.FEEDBACK_MS + 500
        this.dirty = true
    }

    feedbackOn(): boolean {
        return this.feedback != 0 && game.runtime() < this.feedbackUntil
    }

    /** call from update(): clears the feedback banner when its time is up */
    tickFeedback(now: number) {
        if (this.feedback != 0 && now >= this.feedbackUntil) {
            this.feedback = 0
            this.dirty = true
        }
    }

    /** background, header and the controls line */
    drawFrame(c: Image) {
        c.fill(art.BG)
        ui.header(c, levels.name(this.level), this.progress())
        ui.help(c, this.controls())
    }

    /** the "Great!" / "Oops!" banner */
    drawFeedback(c: Image) {
        if (!this.feedbackOn()) return
        const col = this.feedback == 1 ? art.GREEN : art.RED
        ui.panel(c, 8, 92, 144, 24, col)
        ui.paraCenter(c, this.feedbackText, this.feedbackText.length > 24 ? 93 : 100, 24, art.WHITE, 9)
    }
}
