// ============================================================
//  Drawing helpers shared by every screen: text, panels, stars,
//  the header and help line, a tiny 3x5 font (copyright line)
//  and the lesson pictures.
//  Screen: 160x128 on the ARCADE:BIT, the simulator shows 160x120,
//  so only the help line lives below y = 120.
// ============================================================

namespace ui {
    export const F = image.font8              // 6 px wide, 8 px tall
    export const BIG = image.scaledFont(image.font8, 2)
    export const CHARS = 25                   // characters per text line inside a panel

    export const PIC_BOARD = 1      // the little computer
    export const PIC_BUTTONS = 2    // ... with its buttons blinking
    export const PIC_LEDS = 3       // ... with its LEDs blinking
    export const PIC_XY = 4         // the LED grid with x and y
    export const PIC_SOUND = 5      // low and high sound waves
    export const PIC_TILT = 6       // a tilted console and a rolling ball
    export const PIC_COMPASS = 7    // a compass
    export const PIC_RADIO = 8      // two consoles talking by radio
    export const PIC_CODE = 9       // code tiles

    export function blinkOn(): boolean {
        return Math.idiv(game.runtime(), 400) % 2 == 0
    }

    // ---------- text ----------
    export function print(c: Image, s: string, x: number, y: number, col: number) {
        c.print(s, x, y, col, F)
    }

    export function center(c: Image, s: string, y: number, col: number) {
        c.print(s, 80 - s.length * 3, y, col, F)
    }

    export function centerBig(c: Image, s: string, y: number, col: number) {
        c.print(s, 80 - s.length * 6, y, col, BIG)
    }

    /** word-wrapped paragraph; returns the y below it */
    export function para(c: Image, s: string, x: number, y: number, chars: number, col: number, lineH: number): number {
        const lines = txt.wrap(s, chars)
        for (let i = 0; i < lines.length; i++) {
            c.print(lines[i], x, y, col, F)
            y += lineH
        }
        return y
    }

    /** centred word-wrapped paragraph */
    export function paraCenter(c: Image, s: string, y: number, chars: number, col: number, lineH: number): number {
        const lines = txt.wrap(s, chars)
        for (let i = 0; i < lines.length; i++) {
            center(c, lines[i], y, col)
            y += lineH
        }
        return y
    }

    // ---------- shapes ----------
    export function panel(c: Image, x: number, y: number, w: number, h: number, fill: number) {
        c.fillRect(x + 1, y, w - 2, h, fill)
        c.fillRect(x, y + 1, w, h - 2, fill)
    }

    export function frame(c: Image, x: number, y: number, w: number, h: number, col: number) {
        c.drawLine(x + 1, y, x + w - 2, y, col)
        c.drawLine(x + 1, y + h - 1, x + w - 2, y + h - 1, col)
        c.drawLine(x, y + 1, x, y + h - 2, col)
        c.drawLine(x + w - 1, y + 1, x + w - 1, y + h - 2, col)
    }

    export function header(c: Image, title: string, right: string) {
        c.fillRect(0, 0, 160, 12, art.PANEL)
        c.print(title, 3, 2, art.WHITE, F)
        if (right.length > 0) c.print(right, 157 - right.length * 6, 2, art.YELLOW, F)
    }

    /** controls reminder on the bottom line (only visible on the ARCADE:BIT screen) */
    export function help(c: Image, s: string) {
        c.fillRect(0, 120, 160, 8, art.BLACK)
        tinyCenter(c, s, 121, art.LIGHT)
    }

    export function stars(c: Image, x: number, y: number, n: number) {
        for (let i = 0; i < 3; i++)
            c.drawTransparentImage(i < n ? art.STAR : art.STAR_OFF, x + i * 9, y)
    }

    export function bigStars(c: Image, y: number, n: number) {
        for (let i = 0; i < 3; i++) {
            const im = (i < n ? art.STAR : art.STAR_OFF).doubled().doubled()
            c.drawTransparentImage(im, 80 - 46 + i * 32, y)
        }
    }

    /** a big round button label like the ones on the ARCADE:BIT */
    export function bigButton(c: Image, cx: number, cy: number, label: string, col: number) {
        c.fillCircle(cx, cy, 17, art.BLACK)
        c.fillCircle(cx, cy, 15, col)
        c.print(label, cx - label.length * 6 + 1, cy - 7, art.WHITE, BIG)
    }

    // ---------- tiny 3x5 font (upper case, digits, a few signs) ----------
    const TINY_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:-/+()!?,"
    const TINY = [
        0x2BED, 0x6BAE, 0x3923, 0x6B6E, 0x79A7, 0x79A4, 0x396B, 0x5BED, 0x7497, 0x126A,
        0x5BAD, 0x4927, 0x5FED, 0x6B6D, 0x2B6A, 0x6BA4, 0x2B73, 0x6BAD, 0x388E, 0x7492,
        0x5B6F, 0x5B6A, 0x5BFD, 0x5AAD, 0x5A92, 0x72A7, 0x7B6F, 0x2C97, 0x62A7, 0x628E,
        0x5BC9, 0x798E, 0x39EF, 0x7292, 0x7BEF, 0x7BCE, 0x0002, 0x0410, 0x01C0, 0x12A4,
        0x05D0, 0x2922, 0x224A, 0x2482, 0x6282, 0x0014
    ]

    export function tinyWidth(s: string): number {
        let w = 0
        for (let i = 0; i < s.length; i++) w += s.charCodeAt(i) == 169 ? 8 : 4
        return w
    }

    export function tiny(c: Image, s: string, x: number, y: number, col: number) {
        for (let i = 0; i < s.length; i++) {
            const code = s.charCodeAt(i)
            if (code == 169) {
                // copyright sign: a ring with a small C inside
                c.drawCircle(x + 3, y + 2, 3, col)
                c.setPixel(x + 3, y + 1, col)
                c.setPixel(x + 4, y + 1, col)
                c.setPixel(x + 2, y + 2, col)
                c.setPixel(x + 3, y + 3, col)
                c.setPixel(x + 4, y + 3, col)
                x += 8
                continue
            }
            let ch = s.charAt(i)
            if (code >= 97 && code <= 122) ch = String.fromCharCode(code - 32)
            const g = TINY_CHARS.indexOf(ch)
            if (g >= 0) {
                const bits = TINY[g]
                for (let r = 0; r < 5; r++)
                    for (let k = 0; k < 3; k++)
                        if ((bits >> (14 - r * 3 - k)) & 1) c.setPixel(x + k, y + r, col)
            }
            x += 4
        }
    }

    export function tinyCenter(c: Image, s: string, y: number, col: number) {
        tiny(c, s, 80 - Math.idiv(tinyWidth(s), 2), y, col)
    }

    // ---------- 5x5 LEDs, arrows, needles ----------
    /** a 5x5 LED picture: LEDs `size` px big, `step` px apart */
    export function ledGrid(c: Image, x: number, y: number, p: string, size: number, step: number, on: number, off: number) {
        for (let r = 0; r < 5; r++)
            for (let k = 0; k < 5; k++)
                c.fillRect(x + k * step, y + r * step, size, size, p.charAt(r * 5 + k) == "#" ? on : off)
    }

    /** a fat arrow centred on cx, cy. dir: 0 up, 1 right, 2 down, 3 left. s = half its length */
    export function arrow(c: Image, cx: number, cy: number, dir: number, s: number, col: number) {
        const head = Math.idiv(s * 2, 3)
        for (let i = 0; i <= head; i++) cross(c, cx, cy, dir, s - i, -i, i, col)
        const w = Math.max(1, Math.idiv(s, 4))
        for (let d = -s; d <= s - head; d++) cross(c, cx, cy, dir, d, -w, w, col)
    }

    // a line across the arrow, d px from the centre along dir, from a to b sideways
    function cross(c: Image, cx: number, cy: number, dir: number, d: number, a: number, b: number, col: number) {
        if (dir == 0) c.drawLine(cx + a, cy - d, cx + b, cy - d, col)
        else if (dir == 2) c.drawLine(cx + a, cy + d, cx + b, cy + d, col)
        else if (dir == 1) c.drawLine(cx + d, cy + a, cx + d, cy + b, col)
        else c.drawLine(cx - d, cy + a, cx - d, cy + b, col)
    }

    /** a compass needle: deg = where north is on screen, clockwise from straight up */
    export function needle(c: Image, cx: number, cy: number, deg: number, r: number) {
        const a = deg * Math.PI / 180
        const sx = Math.sin(a)
        const sy = -Math.cos(a)
        for (let w = -1; w <= 1; w++) {
            const ox = Math.round(-sy * w)
            const oy = Math.round(sx * w)
            c.drawLine(cx + ox, cy + oy, cx + Math.round(sx * r) + ox, cy + Math.round(sy * r) + oy, art.RED)
            c.drawLine(cx + ox, cy + oy, cx - Math.round(sx * r) + ox, cy - Math.round(sy * r) + oy, art.WHITE)
        }
        c.fillCircle(cx, cy, 2, art.GREY)
    }

    /** where a point at `deg` (clockwise from up) and radius r lands: [x, y] */
    export function around(cx: number, cy: number, deg: number, r: number): number[] {
        const a = deg * Math.PI / 180
        return [cx + Math.round(Math.sin(a) * r), cy - Math.round(Math.cos(a) * r)]
    }

    /** a small handheld console, 40x26 */
    export function consoleIcon(c: Image, x: number, y: number, body: number) {
        panel(c, x, y, 40, 26, body)
        c.fillRect(x + 12, y + 4, 16, 13, art.BLACK)
        c.fillRect(x + 4, y + 11, 6, 2, art.BLACK)
        c.fillRect(x + 6, y + 9, 2, 6, art.BLACK)
        c.fillCircle(x + 33, y + 10, 2, art.BLACK)
        c.fillCircle(x + 35, y + 15, 2, art.BLACK)
    }

    // ---------- lesson pictures (drawn in the 52 px under the header) ----------
    /** a little computer board, 72x52: LEDs, buttons A and B, a chip and pins */
    export function board(c: Image, x: number, y: number, highlight: number) {
        panel(c, x, y, 72, 52, art.DBLUE)
        frame(c, x, y, 72, 52, art.SKY)
        ledGrid(c, x + 23, y + 6, art.LED_SMILE, 3, 6, art.RED, art.PANEL)
        c.print("A", x + 6, y + 8, art.WHITE, F)
        c.print("B", x + 61, y + 8, art.WHITE, F)
        c.fillCircle(x + 9, y + 26, 5, art.LIGHT)
        c.fillCircle(x + 9, y + 26, 3, art.BLACK)
        c.fillCircle(x + 63, y + 26, 5, art.LIGHT)
        c.fillCircle(x + 63, y + 26, 3, art.BLACK)
        c.fillRect(x + 29, y + 36, 14, 6, art.BLACK)
        for (let p = 0; p < 16; p++) c.fillRect(x + 5 + p * 4, y + 45, 2, 5, art.YELLOW)
        if (highlight > 0 && blinkOn()) {
            if (highlight == PIC_BUTTONS) {
                c.drawCircle(x + 9, y + 26, 8, art.YELLOW)
                c.drawCircle(x + 63, y + 26, 8, art.YELLOW)
            } else if (highlight == PIC_LEDS) {
                frame(c, x + 20, y + 3, 33, 33, art.YELLOW)
            }
        }
    }

    function picXY(c: Image, y: number) {
        const x0 = 56
        const y0 = y + 12
        for (let r = 0; r < 5; r++)
            for (let k = 0; k < 5; k++)
                c.fillRect(x0 + k * 8, y0 + r * 8, 6, 6, k == 3 && r == 1 ? art.RED : art.PANEL)
        for (let i = 0; i < 5; i++) {
            tiny(c, "" + i, x0 + 1 + i * 8, y + 5, art.YELLOW)
            tiny(c, "" + i, x0 - 7, y0 + 1 + i * 8, art.SKY)
        }
        c.print("x", x0 + 42, y + 2, art.YELLOW, F)
        c.print("y", x0 - 8, y0 + 40, art.SKY, F)
        c.print("x=3", 108, y + 18, art.YELLOW, F)
        c.print("y=1", 108, y + 30, art.SKY, F)
    }

    function wave(c: Image, x: number, cy: number, w: number, period: number, col: number) {
        let py = cy
        for (let i = 0; i < w; i++) {
            const ny = cy + Math.round(Math.sin(i * 2 * Math.PI / period) * 9)
            c.drawLine(x + i - 1, py, x + i, ny, col)
            py = ny
        }
    }

    function picSound(c: Image, y: number) {
        wave(c, 10, y + 20, 64, 32, art.SKY)
        wave(c, 86, y + 20, 64, 8, art.PINK)
        const lo = txt.T("LOW", "RENDAH")
        const hi = txt.T("HIGH", "TINGGI")
        c.print(lo, 42 - lo.length * 3, y + 36, art.SKY, F)
        c.print(hi, 118 - hi.length * 3, y + 36, art.PINK, F)
    }

    function picTilt(c: Image, y: number) {
        // a ramp, the ball rolls to the low side
        for (let t = 0; t < 3; t++) c.drawLine(24, y + 14 + t, 136, y + 40 + t, art.GREEN)
        c.fillCircle(58, y + 15, 6, art.ORANGE)
        arrow(c, 100, y + 18, 1, 10, art.YELLOW)
        const s = txt.T("down hill!", "menuruni bukit!")
        c.print(s, 132 - s.length * 6, y + 44, art.LIGHT, F)
        consoleIcon(c, 8, y + 26, art.BLUE)
    }

    function picCompass(c: Image, y: number) {
        const cx = 80
        const cy = y + 26
        c.fillCircle(cx, cy, 24, art.PANEL)
        c.drawCircle(cx, cy, 24, art.LIGHT)
        c.print(txt.T("N", "U"), cx - 2, cy - 21, art.RED, F)
        c.print(txt.T("S", "S"), cx - 2, cy + 14, art.WHITE, F)
        c.print(txt.T("E", "T"), cx + 15, cy - 3, art.WHITE, F)
        c.print(txt.T("W", "B"), cx - 20, cy - 3, art.WHITE, F)
        needle(c, cx, cy, 0, 12)
    }

    /** part of a circle, from angle a to b (degrees, clockwise from up) */
    export function arc(c: Image, cx: number, cy: number, r: number, a: number, b: number, col: number) {
        for (let d = a; d <= b; d += 4) {
            const p = around(cx, cy, d, r)
            c.setPixel(p[0], p[1], col)
        }
    }

    function picRadio(c: Image, y: number) {
        consoleIcon(c, 8, y + 14, art.BLUE)
        consoleIcon(c, 112, y + 14, art.ORANGE)
        for (let i = 0; i < 3; i++) {
            arc(c, 52, y + 27, 6 + i * 7, 50, 130, art.YELLOW)
            arc(c, 108, y + 27, 6 + i * 7, 230, 310, art.YELLOW)
        }
    }

    function picCode(c: Image, y: number) {
        panel(c, 24, y + 6, 112, 18, art.ORANGE)
        c.print(txt.T("when A pressed", "bila A ditekan"), 30, y + 11, art.WHITE, F)
        panel(c, 36, y + 28, 100, 18, art.BLUE)
        c.print(txt.T("show", "papar"), 42, y + 33, art.WHITE, F)
        ledGrid(c, 116, y + 30, art.LED_HEART, 2, 3, art.RED, art.DBLUE)
        c.fillRect(24, y + 24, 12, 22, art.ORANGE)
    }

    /** draw lesson picture n, its top at y */
    export function picture(c: Image, n: number, y: number) {
        if (n == PIC_BOARD || n == PIC_BUTTONS || n == PIC_LEDS) board(c, 44, y, n)
        else if (n == PIC_XY) picXY(c, y)
        else if (n == PIC_SOUND) picSound(c, y)
        else if (n == PIC_TILT) picTilt(c, y)
        else if (n == PIC_COMPASS) picCompass(c, y)
        else if (n == PIC_RADIO) picRadio(c, y)
        else if (n == PIC_CODE) picCode(c, y)
    }

    export function pictureAnimated(n: number): boolean {
        return n == PIC_BUTTONS || n == PIC_LEDS
    }
}
