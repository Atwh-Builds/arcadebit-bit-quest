// ============================================================
//  Colours (palette indexes from pxt.json), sprites and the
//  5x5 LED pictures.
// ============================================================

namespace art {
    export const WHITE = 1
    export const RED = 2
    export const BLUE = 3        // Cytron blue
    export const YELLOW = 4
    export const GREEN = 5
    export const PINK = 6
    export const ORANGE = 7      // Cytron orange
    export const PURPLE = 8
    export const GREY = 9
    export const LIGHT = 10
    export const PANEL = 11
    export const BG = 12
    export const SKY = 13
    export const DBLUE = 14
    export const BLACK = 15

    /** avatar colours a player can pick (Bitty's body colour) */
    export const AVATARS = [BLUE, ORANGE, GREEN, PINK, PURPLE, RED]
    /** one colour per world */
    export const WORLD_COLOURS = [ORANGE, RED, PURPLE, GREEN, DBLUE, BLUE, YELLOW]

    // Bitty the robot, 16x16. Body colour 3 is swapped for avatars.
    export const BITTY = img`
        . . . . . . . 4 4 . . . . . . .
        . . . . . . . 9 9 . . . . . . .
        . . 3 3 3 3 3 3 3 3 3 3 3 3 . .
        . 3 3 3 3 3 3 3 3 3 3 3 3 3 3 .
        . 3 f f f f f f f f f f f f 3 .
        . 3 f d d f f f f f f d d f 3 .
        . 3 f d d f f f f f f d d f 3 .
        . 3 f f f f f f f f f f f f 3 .
        . 3 f f f d f f f f d f f f 3 .
        . 3 f f f f d d d d f f f f 3 .
        . 3 3 3 3 3 3 3 3 3 3 3 3 3 3 .
        . . . . . 9 9 9 9 9 9 . . . . .
        . . 3 3 3 3 3 3 3 3 3 3 3 3 . .
        . 3 3 1 1 3 3 4 4 3 3 1 1 3 3 .
        . . . 3 3 . . . . . . 3 3 . . .
        . . . e e . . . . . . e e . . .
    `

    export const STAR = img`
        . . . 4 . . .
        . . 4 4 4 . .
        4 4 4 4 4 4 4
        . 4 4 4 4 4 .
        . . 4 4 4 . .
        . 4 4 . 4 4 .
        4 4 . . . 4 4
    `
    export const STAR_OFF = img`
        . . . 9 . . .
        . . 9 9 9 . .
        9 9 9 9 9 9 9
        . 9 9 9 9 9 .
        . . 9 9 9 . .
        . 9 9 . 9 9 .
        9 9 . . . 9 9
    `
    export const LOCK = img`
        . . a a a . .
        . a . . . a .
        . a . . . a .
        a a a a a a a
        a a a 9 a a a
        a a a 9 a a a
        a a a a a a a
    `

    /** Bitty in another body colour */
    export function bitty(colour: number): Image {
        const im = BITTY.clone()
        if (colour != BLUE) im.replace(BLUE, colour)
        return im
    }

    // ---------- 5x5 LED pictures: 25 characters, "#" = on ----------
    // All drawn for BIT:QUEST (letters are 5 LEDs wide, icons are our own).
    export const LED_A = ".###." + "#...#" + "#####" + "#...#" + "#...#"
    export const LED_B = "####." + "#...#" + "####." + "#...#" + "####."
    export const LED_AB = "#...#" + "#...#" + "..#.." + "#...#" + "#...#"
    export const LED_SMILE = ".#.#." + ".#.#." + "....." + "#...#" + ".###."
    export const LED_SAD = ".#.#." + ".#.#." + "....." + ".###." + "#...#"
    export const LED_TICK = "....#" + "...##" + "#.##." + "###.." + ".#..."
    export const LED_CROSS = "....." + ".#.#." + "..#.." + ".#.#." + "....."
    export const LED_ALL = "#####" + "#####" + "#####" + "#####" + "#####"
    export const LED_NONE = "....." + "....." + "....." + "....." + "....."
    export const LED_HEART = "##.##" + "#####" + "#####" + ".###." + "..#.."
    export const LED_STAR = "..#.." + "#####" + ".###." + ".#.#." + "#...#"
    export const LED_QUESTION = ".###." + "#...#" + "..##." + "....." + "..#.."
    export const LED_HOUSE = "..#.." + ".#.#." + "#...#" + "#.#.#" + "#.#.#"
    export const LED_FISH = "....." + ".##.#" + "#####" + ".##.#" + "....."
    export const LED_TREE = ".###." + "#####" + ".###." + "..#.." + ".###."
    export const LED_MOON = ".###." + "##..." + "#...." + "##..." + ".###."
    export const LED_NOTE = "..##." + "..#.#" + "..#.." + "###.." + "###.."
    /** arrows: 0 up, 1 right, 2 down, 3 left */
    export const LED_ARROWS = [
        "..#.." + ".###." + "#####" + "..#.." + "..#..",
        "..#.." + "..##." + "#####" + "..##." + "..#..",
        "..#.." + "..#.." + "#####" + ".###." + "..#..",
        "..#.." + ".##.." + "#####" + ".##.." + "..#.."
    ]
    /** the icons used by the LED and radio levels, and their names */
    export const ICONS = [LED_HEART, LED_SMILE, LED_STAR, LED_HOUSE, LED_FISH, LED_TREE, LED_MOON, LED_SAD]
    export function iconName(i: number): string {
        switch (i) {
            case 0: return txt.T("HEART", "HATI")
            case 1: return txt.T("SMILE", "SENYUM")
            case 2: return txt.T("STAR", "BINTANG")
            case 3: return txt.T("HOUSE", "RUMAH")
            case 4: return txt.T("FISH", "IKAN")
            case 5: return txt.T("TREE", "POKOK")
            case 6: return txt.T("MOON", "BULAN")
            default: return txt.T("SAD", "SEDIH")
        }
    }

    // a 5x5 letter font (5 LEDs wide) for the letters the levels use
    export const LETTERS = "ABCEHILNOSTU"
    const GLYPHS = [
        ".###." + "#...#" + "#####" + "#...#" + "#...#",
        "####." + "#...#" + "####." + "#...#" + "####.",
        ".####" + "#...." + "#...." + "#...." + ".####",
        "#####" + "#...." + "####." + "#...." + "#####",
        "#...#" + "#...#" + "#####" + "#...#" + "#...#",
        "#####" + "..#.." + "..#.." + "..#.." + "#####",
        "#...." + "#...." + "#...." + "#...." + "#####",
        "#...#" + "##..#" + "#.#.#" + "#..##" + "#...#",
        ".###." + "#...#" + "#...#" + "#...#" + ".###.",
        ".####" + "#...." + ".###." + "....#" + "####.",
        "#####" + "..#.." + "..#.." + "..#.." + "..#..",
        "#...#" + "#...#" + "#...#" + "#...#" + ".###."
    ]
    export function letter(ch: string): string {
        const i = LETTERS.indexOf(ch)
        return i >= 0 ? GLYPHS[i] : LED_QUESTION
    }

    /** n dots lit, filling row by row (0..25) */
    export function ledCount(n: number): string {
        let s = ""
        for (let i = 0; i < 25; i++) s = s + (i < n ? "#" : ".")
        return s
    }

    /** a bar graph: n of 5 columns lit from the left, full height */
    export function ledBars(n: number): string {
        let s = ""
        for (let i = 0; i < 25; i++) s = s + (i % 5 < n ? "#" : ".")
        return s
    }

    /** one LED on at x, y (0..4) */
    export function ledDot(x: number, y: number): string {
        let s = ""
        for (let i = 0; i < 25; i++) s = s + (i == y * 5 + x ? "#" : ".")
        return s
    }

    /** a needle from the middle pointing at deg (clockwise from the top edge) */
    export function ledNeedle(deg: number): string {
        const a = deg * Math.PI / 180
        const on: boolean[] = []
        for (let i = 0; i < 25; i++) on.push(i == 12)
        for (let r = 1; r <= 2; r++) {
            const x = 2 + Math.round(Math.sin(a) * r)
            const y = 2 - Math.round(Math.cos(a) * r)
            on[y * 5 + x] = true
        }
        let s = ""
        for (let i = 0; i < 25; i++) s = s + (on[i] ? "#" : ".")
        return s
    }
}
