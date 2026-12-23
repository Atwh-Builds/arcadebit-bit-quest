// ============================================================
//  Text: the language switch and word wrapping (pure logic,
//  tested in Node by tests/logic.test.js).
//  Every on-screen sentence is written as T(english, malay).
// ============================================================

namespace txt {
    export const EN = 0
    export const MS = 1
    export let lang = EN

    /** pick the sentence for the current language */
    export function T(en: string, ms: string): string {
        return lang == MS ? ms : en
    }

    /**
     * Split text into lines of at most `max` characters, breaking at spaces.
     * "\n" forces a new line. Words longer than a line are cut.
     */
    export function wrap(s: string, max: number): string[] {
        const out: string[] = []
        let line = ""
        let word = ""
        for (let i = 0; i <= s.length; i++) {
            const ch = i < s.length ? s.charAt(i) : " "
            if (ch == " " || ch == "\n") {
                if (word.length > 0) {
                    if (line.length == 0) line = word
                    else if (line.length + 1 + word.length <= max) line = line + " " + word
                    else {
                        out.push(line)
                        line = word
                    }
                    while (line.length > max) {
                        out.push(line.substr(0, max))
                        line = line.substr(max)
                    }
                    word = ""
                }
                if (ch == "\n") {
                    out.push(line)
                    line = ""
                }
            } else {
                word = word + ch
            }
        }
        if (line.length > 0) out.push(line)
        return out
    }
}
