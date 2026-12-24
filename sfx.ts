// ============================================================
//  Sounds: made with music.createSoundEffect and played in the
//  background, so the screen never waits for them.
// ============================================================

namespace sfx {
    function fx(wave: WaveShape, f0: number, f1: number, v0: number, v1: number, ms: number): music.SoundEffect {
        return music.createSoundEffect(wave, f0, f1, v0, v1, ms, SoundExpressionEffect.None, InterpolationCurve.Linear)
    }
    function bg(s: music.SoundEffect) {
        music.play(s, music.PlaybackMode.InBackground)
    }

    // a few notes in a row, on their own fiber (0 = rest)
    let queue: number[] = []
    let running = false
    function tune(notes: number[], ms: number, wave: WaveShape) {
        for (let i = 0; i < notes.length; i++) queue.push(notes[i])
        if (running) return
        running = true
        control.runInParallel(function () {
            while (queue.length > 0) {
                const f = queue.shift()
                if (f > 0) music.play(fx(wave, f, f, 130, 60, ms), music.PlaybackMode.UntilDone)
                else pause(ms)
            }
            running = false
        })
    }

    export function move() { bg(fx(WaveShape.Triangle, 900, 1000, 60, 0, 25)) }
    export function select() { bg(fx(WaveShape.Square, 900, 1500, 100, 0, 80)) }
    export function back() { bg(fx(WaveShape.Triangle, 900, 500, 110, 0, 90)) }
    export function tick() { bg(fx(WaveShape.Square, 1500, 1500, 80, 0, 30)) }
    export function good() { bg(fx(WaveShape.Square, 1000, 1800, 110, 0, 110)) }
    export function bad() { bg(fx(WaveShape.Noise, 400, 100, 140, 0, 220)) }
    export function locked() { bg(fx(WaveShape.Square, 300, 200, 110, 0, 150)) }
    export function star() { bg(fx(WaveShape.Square, 1300, 2400, 110, 0, 120)) }
    /** a plain note, used by the sound lessons */
    export function note(f: number, ms: number) { bg(fx(WaveShape.Triangle, f, f, 150, 120, ms)) }
    /** a sound that slides from f0 to f1 (sound shapes) */
    export function sweep(f0: number, f1: number, ms: number) { bg(fx(WaveShape.Sine, f0, f1, 160, 140, ms)) }
    /** radio static: a wrong group */
    export function hiss() { bg(fx(WaveShape.Noise, 3000, 2500, 60, 30, 500)) }
    /** a short radio blip */
    export function blip() { bg(fx(WaveShape.Sine, 1800, 2200, 90, 0, 40)) }
    export function win() { tune([523, 659, 784, 0, 1047], 90, WaveShape.Square) }
    export function fanfare() { tune([523, 523, 784, 0, 659, 784, 1047], 110, WaveShape.Square) }
}
