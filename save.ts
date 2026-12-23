// ============================================================
//  Saves: 3 player slots, each with an avatar colour and 0-3 stars
//  per level. Stars are packed 2 bits per level, 12 levels per
//  number, so a slot needs only a few settings entries.
//  Keys: "bq_lang", "bq<slot>u" (used), "bq<slot>c" (colour),
//        "bq<slot>x" (teacher unlock-all), "bq<slot>s<part>" (stars).
//  The pure parts (pack, unpack, unlock rules) are tested in Node.
// ============================================================

namespace save {
    export const NSLOTS = 3
    export const NLEVELS = 32          // must match levels.N (checked by the tests)
    export const PER_PART = 12
    export const NPARTS = 3            // ceil(NLEVELS / PER_PART)

    export let slot = 0
    export let stars: number[] = []    // stars of the current slot
    export let allOpen = false         // teacher unlock-all for the current slot

    // ---------- pure helpers ----------
    export function pack(st: number[], part: number): number {
        let v = 0
        for (let i = 0; i < PER_PART; i++) {
            const L = part * PER_PART + i
            const s = L < st.length ? st[L] : 0
            v = v | ((s & 3) << (2 * i))
        }
        return v
    }

    export function unpack(v: number, part: number, st: number[]) {
        for (let i = 0; i < PER_PART; i++) {
            const L = part * PER_PART + i
            if (L < st.length) st[L] = (v >> (2 * i)) & 3
        }
    }

    export function emptyStars(): number[] {
        const st: number[] = []
        for (let i = 0; i < NLEVELS; i++) st.push(0)
        return st
    }

    /** a level can be played when it is the first, the one before it has a star, or all are open */
    export function unlocked(st: number[], L: number, open: boolean): boolean {
        if (open || L == 0) return true
        return st[L - 1] > 0
    }

    export function total(st: number[]): number {
        let t = 0
        for (let i = 0; i < st.length; i++) t += st[i]
        return t
    }

    /** index of the first level without stars (or the last level when all are done) */
    export function nextLevel(st: number[]): number {
        for (let i = 0; i < st.length; i++) if (st[i] == 0) return i
        return st.length - 1
    }

    // ---------- flash storage ----------
    function key(s: number, k: string): string {
        return "bq" + s + k
    }

    export function used(s: number): boolean {
        return settings.exists(key(s, "u"))
    }

    export function colour(s: number): number {
        return settings.exists(key(s, "c")) ? settings.readNumber(key(s, "c")) : 0
    }

    export function loadStars(s: number): number[] {
        const st = emptyStars()
        for (let p = 0; p < NPARTS; p++) {
            const k = key(s, "s" + p)
            if (settings.exists(k)) unpack(settings.readNumber(k), p, st)
        }
        return st
    }

    export function open(s: number) {
        slot = s
        stars = loadStars(s)
        allOpen = settings.exists(key(s, "x"))
    }

    export function create(s: number, colourIndex: number) {
        settings.writeNumber(key(s, "u"), 1)
        settings.writeNumber(key(s, "c"), colourIndex)
        for (let p = 0; p < NPARTS; p++) settings.writeNumber(key(s, "s" + p), 0)
        settings.remove(key(s, "x"))
        open(s)
    }

    export function erase(s: number) {
        settings.remove(key(s, "u"))
        settings.remove(key(s, "c"))
        settings.remove(key(s, "x"))
        for (let p = 0; p < NPARTS; p++) settings.remove(key(s, "s" + p))
    }

    /** keep the best result; returns true when it improved */
    export function record(L: number, n: number): boolean {
        if (n <= stars[L]) return false
        stars[L] = n
        const p = Math.idiv(L, PER_PART)
        settings.writeNumber(key(slot, "s" + p), pack(stars, p))
        return true
    }

    export function openAll() {
        allOpen = true
        settings.writeNumber(key(slot, "x"), 1)
    }

    export function loadLang() {
        txt.lang = settings.exists("bq_lang") ? settings.readNumber("bq_lang") : txt.EN
    }

    export function saveLang() {
        settings.writeNumber("bq_lang", txt.lang)
    }
}
