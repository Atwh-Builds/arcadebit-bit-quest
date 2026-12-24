// Writes tests/sim-tour.json: a simulator walk through every level of worlds 2-7
// (teacher mode opens them): lesson page 1, the activity, and a few moves.
// Usage: node tests/sim-tour.js
const fs = require("fs")
const K = (k, n) => Array.from({ length: n || 1 }, () => ["key", 0, k])
const W = ms => [["wait", ms]]
const S = name => [["shot", 0, name]]
const A = "Space", B = "KeyX"
// [name, lesson pages, sensor level (has a "get ready" screen), moves to try]
const worlds = [
    [["05_light", 2, 0, [...K("ArrowLeft", 2), ...K("ArrowUp", 2), ...K(A), ...K("ArrowRight", 4), ...K(A)]],
     ["06_xy", 2, 0, [...K("ArrowRight", 2), ...K("ArrowDown")]],
     ["07_copy", 2, 0, [...K("ArrowUp"), ...K("ArrowLeft"), ...K(A), ...K(B)]],
     ["08_ledmatch", 2, 0, [...K("ArrowRight")]],
     ["09_ledword", 2, 0, [...W(900)]]],
    [["10_pitch", 2, 0, [...W(2200)]],
     ["11_echo", 2, 0, [...W(900)]],
     ["12_shape", 2, 0, [...W(1600)]],
     ["13_tune", 2, 0, [...W(2400), ...K("ArrowUp", 2), ...K("ArrowRight"), ...K("ArrowUp", 4)]]],
    [["14_tiltdir", 2, 1, [["hold", 0, "ArrowRight", 600]]],
     ["15_bubble", 2, 1, [["hold", 0, "ArrowLeft", 500]]],
     ["16_maze", 2, 1, [["hold", 0, "ArrowRight", 1300]]],
     ["17_shake", 2, 1, [...K(A, 3)]],
     ["18_catch", 2, 1, [["hold", 0, "ArrowLeft", 600]]]],
    [["19_calib", 3, 1, []],
     ["20_north", 2, 1, [["hold", 0, "ArrowRight", 800]]],
     ["21_nesw", 2, 1, [["hold", 0, "ArrowLeft", 700]]],
     ["22_magnet", 2, 1, [["hold", 0, "ArrowUp", 800]]]],
    [["23_send", 2, 0, [...K("ArrowRight", 2)]],
     ["24_group", 2, 0, [...K("ArrowUp", 3)]],
     ["25_decode", 2, 0, [...W(2600)]],
     ["26_signal", 2, 0, [...K("ArrowRight", 2), ...K("ArrowDown")]]],
    [["27_event", 2, 0, [...K("ArrowRight"), ...K("ArrowDown"), ...K("ArrowRight")]],
     ["28_steps", 2, 0, [...K("ArrowRight", 2), ...K("ArrowDown"), ...K("ArrowRight", 2)]],
     ["29_loop", 2, 0, [...K("ArrowRight", 2), ...K("ArrowDown", 3), ...K("ArrowRight", 2)]],
     ["30_sensor", 2, 0, [...K("ArrowRight"), ...K("ArrowDown"), ...K("ArrowRight")]],
     ["31_grad", 2, 0, []]]
]
let steps = [
    ...W(4000), ...K(A), ...W(300), ...K(A), ...W(300), ...K(A), ...W(600),      // play, new player, robot
    ["click", 0, "menu"], ...W(300), ...K("ArrowRight"), ...K(A), ...W(300),    // teacher mode: open all
    ...S("40_worlds_open")
]
for (let w = 0; w < worlds.length; w++) {
    steps.push(...K("ArrowDown"), ...W(200), ...K(A), ...W(400))              // next world, its first level
    worlds[w].forEach(([name, pages, sensor, moves], i) => {
        if (i > 0) steps.push(...K("ArrowRight"), ...W(200))
        steps.push(...K(A), ...W(500), ...S(name + "_lesson"))
        steps.push(...K(A, pages), ...W(600))
        if (name.startsWith("19")) {      // the compass turn comes first
            steps.push(...S(name + "_turn"), ["hold", 0, "ArrowRight", 2000], ...S(name + "_turning"), ["hold", 0, "ArrowRight", 2800], ...W(600))
        }
        if (sensor) steps.push(...S(name + "_ready"), ...K(A), ...W(500))
        steps.push(...S(name + "_play"), ...moves, ...W(400), ...S(name + "_move"))
        steps.push(["click", 0, "menu"], ...W(200), ...K("ArrowDown", 2), ...K(A), ...W(400))   // pause: back to map
    })
    steps.push(...K(B), ...W(300))
}
fs.writeFileSync(__dirname + "/sim-tour.json", JSON.stringify(steps))
console.log(steps.length + " steps")
