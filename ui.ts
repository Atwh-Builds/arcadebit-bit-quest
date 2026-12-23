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

    export const PIC_MICROBIT = 1
    export const PIC_BUTTONS = 2
    export const PIC_LEDS = 3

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

    // ---------- lesson pictures ----------
    /** the front of a micro:bit, 72x52, with the buttons or the LEDs highlighted */
    export function microbit(c: Image, x: number, y: number, highlight: number) {
        panel(c, x, y, 72, 52, art.BLACK)
        frame(c, x, y, 72, 52, art.GREY)
        // logo
        c.fillRect(x + 32, y + 3, 8, 4, art.YELLOW)
        c.fillRect(x + 34, y + 4, 4, 2, art.BLACK)
        // 5x5 LEDs showing a smile
        const face = art.LED_SMILE
        for (let r = 0; r < 5; r++)
            for (let k = 0; k < 5; k++) {
                const on = face.charAt(r * 5 + k) == "#"
                c.fillRect(x + 23 + k * 6, y + 10 + r * 5, 3, 3, on ? art.RED : art.GREY)
            }
        // buttons A and B
        c.print("A", x + 6, y + 10, art.WHITE, F)
        c.print("B", x + 61, y + 10, art.WHITE, F)
        c.fillCircle(x + 9, y + 25, 5, art.LIGHT)
        c.fillCircle(x + 9, y + 25, 3, art.BLACK)
        c.fillCircle(x + 63, y + 25, 5, art.LIGHT)
        c.fillCircle(x + 63, y + 25, 3, art.BLACK)
        // gold edge connector with the 5 big pins
        c.fillRect(x + 2, y + 41, 68, 9, art.YELLOW)
        for (let p = 0; p < 5; p++) c.fillCircle(x + 8 + p * 14, y + 45, 2, art.BLACK)
        if (highlight > 0 && blinkOn()) {
            if (highlight == PIC_BUTTONS) {
                c.drawCircle(x + 9, y + 25, 8, art.YELLOW)
                c.drawCircle(x + 63, y + 25, 8, art.YELLOW)
            } else if (highlight == PIC_LEDS) {
                frame(c, x + 20, y + 7, 33, 29, art.YELLOW)
            }
        }
    }

    /** draw lesson picture n centred at y */
    export function picture(c: Image, n: number, y: number) {
        if (n == PIC_MICROBIT) microbit(c, 44, y, 0)
        else if (n == PIC_BUTTONS) microbit(c, 44, y, PIC_BUTTONS)
        else if (n == PIC_LEDS) microbit(c, 44, y, PIC_LEDS)
    }

    export function pictureAnimated(n: number): boolean {
        return n == PIC_BUTTONS || n == PIC_LEDS
    }
}
