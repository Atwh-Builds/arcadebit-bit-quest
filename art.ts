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
    export const LED_A = ".##.." + "#..#." + "####." + "#..#." + "#..#."
    export const LED_B = "###.." + "#..#." + "###.." + "#..#." + "###.."
    export const LED_AB = "#...#" + "#...#" + "..#.." + "#...#" + "#...#"
    export const LED_SMILE = "....." + ".#.#." + "....." + "#...#" + ".###."
    export const LED_TICK = "....." + "....#" + "...#." + "#.#.." + ".#..."
    export const LED_CROSS = "#...#" + ".#.#." + "..#.." + ".#.#." + "#...#"
    export const LED_ALL = "#####" + "#####" + "#####" + "#####" + "#####"
    export const LED_NONE = "....." + "....." + "....." + "....." + "....."
    export const LED_HEART = ".#.#." + "#####" + "#####" + ".###." + "..#.."
    export const LED_STAR = "..#.." + "#####" + ".###." + ".#.#." + "#...#"
    export const LED_QUESTION = ".###." + "#...#" + "..##." + "....." + "..#.."

    /** n dots lit, filling row by row (0..25) */
    export function ledCount(n: number): string {
        let s = ""
        for (let i = 0; i < 25; i++) s = s + (i < n ? "#" : ".")
        return s
    }
}
