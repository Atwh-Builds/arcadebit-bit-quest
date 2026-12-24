// ============================================================
//  Motion and compass for Tilt Mountain and Magnet Cave.
//
//  The accelerometer and magnetometer (hw/arcadebit/tilt.cpp)
//  give readings in the sensor's own axes, and we don't know how
//  the sensor sits inside the ARCADE:BIT. So the player teaches
//  us once (kept in flash, for the whole console):
//    1. hold it still the way you like to play, press A
//    2. tilt it to the RIGHT, press A
//    3. tilt the top AWAY from you, press A
//  The way the reading moves in steps 2 and 3 gives "right" and
//  "forward" in sensor axes. Tilt is then the change from the
//  still reading, measured along those two directions, so it
//  works whatever way round the sensor is.
//
//  Compass: one slow turn lying flat. Gravity then gives the
//  screen normal, so with "right" and "away" we know the flat
//  directions of the right and top edges. The console's own
//  magnets (speaker, batteries) add an offset: the readings make
//  a circle around it. The heading compares the field (up/down
//  part removed) with the two edges: no cross products, so it is
//  right even if the sensor's axes are mirrored.
//
//  No sensor (the simulator): the arrow buttons tilt and turn a
//  pretend console, so every level can still be played.
// ============================================================

namespace motion {
    export let real = false            // real sensors in use
    export let calibrated = false      // tilt directions known
    export let compassReady = false    // compass offset known

    // calibration, sensor axes
    let R = [1, 0, 0]                  // the reading moves this way when tilting right
    let F = [0, 1, 0]                  // ... and this way when the top tilts away
    let up = [0, 0, 1]                 // the still reading, as a unit vector
    let off = [0, 0, 0]                // compass offset
    // compass frame: the console's right edge, top edge and screen
    // normal while it lies flat (unit vectors, sensor axes)
    let cr = [1, 0, 0]
    let cf = [0, 1, 0]

    // smoothed accelerometer reading and the "still" reference
    let g = [0, 0, 1000]
    let g0 = [0, 0, 1000]
    let calTmp = [0, 0, 1000]
    export let right = 0               // milli-g, + = tilted right
    export let fwd = 0                 // milli-g, + = top tilted away
    export let force = 1000            // total reading, milli-g (1000 = still)
    export let shakes = 0              // shakes counted so far
    let shakeArmed = true

    // compass
    export let heading = 0             // 0..359, where the top edge points, 0 = north
    export let field = 0               // field strength, raw (1.5 mG per step)
    let m = [0, 0, 0]
    let hc = 1
    let hs = 0

    // pretend console (no sensor)
    let vr = 0
    let vf = 0
    let vh = 0
    let vmag = 0
    /** tests: fixed tilt, heading and magnet instead of the arrow buttons */
    export let forced = false
    export let fR = 0
    export let fF = 0
    export let fH = 0
    export let fMag = 0

    export function init() {
        real = control.deviceDalVersion() != "sim" && tilt.available()
        load()
    }

    // ---------- small vector helpers ----------
    function dot(a: number[], b: number[]): number { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] }
    function len(a: number[]): number { return Math.sqrt(dot(a, a)) }
    function unit(a: number[]): number[] {
        const n = len(a)
        if (n < 1e-6) return null
        return [a[0] / n, a[1] / n, a[2] / n]
    }
    /** a with its part along the unit vector u removed */
    function flat(a: number[], u: number[]): number[] {
        const d = dot(a, u)
        return [a[0] - d * u[0], a[1] - d * u[1], a[2] - d * u[2]]
    }

    // ---------- every frame ----------
    export function update(dt: number) {
        if (real) {
            tilt.update()
            const a = [tilt.axis(0), tilt.axis(1), tilt.axis(2)]
            for (let i = 0; i < 3; i++) g[i] += (a[i] - g[i]) * 0.35
            force = Math.round(len(a))
            const d = [g[0] - g0[0], g[1] - g0[1], g[2] - g0[2]]
            right = Math.round(dot(d, R))
            fwd = Math.round(dot(d, F))
        } else {
            let tr = 0
            let tf = 0
            if (forced) { tr = fR; tf = fF }
            else {
                if (controller.left.isPressed()) tr = -600
                if (controller.right.isPressed()) tr = 600
                if (controller.up.isPressed()) tf = 600
                if (controller.down.isPressed()) tf = -600
            }
            const step = dt * 3
            vr = forced ? tr : approach(vr, tr, step)
            vf = forced ? tf : approach(vf, tf, step)
            right = vr
            fwd = vf
            force = 1000
        }
        // shake: a big jolt, then calm again before the next one counts
        const jolt = Math.abs(force - 1000)
        if (shakeArmed && jolt > 650) { shakes++; shakeArmed = false }
        else if (!shakeArmed && jolt < 250) shakeArmed = true
    }

    function approach(v: number, t: number, step: number): number {
        if (v < t) return Math.min(t, v + step)
        if (v > t) return Math.max(t, v - step)
        return v
    }

    /** pretend shake (no sensor) */
    export function fakeShake() { shakes++ }

    /** the way the console is held now becomes "level" */
    export function zero() {
        for (let i = 0; i < 3; i++) g0[i] = g[i]
        right = 0
        fwd = 0
        vr = 0
        vf = 0
    }

    // ---------- tilt calibration ----------
    /** step 0: still, 1: tilted right, 2: top tilted away.
     *  Returns false when the console wasn't tilted enough. */
    export function calStep(step: number): boolean {
        if (!real) return true
        if (step == 0) {
            for (let i = 0; i < 3; i++) calTmp[i] = g[i]
            return len(calTmp) > 500
        }
        const d = [g[0] - calTmp[0], g[1] - calTmp[1], g[2] - calTmp[2]]
        if (step == 1) {
            if (len(d) < 250) return false
            R = unit(d)
            return true
        }
        const f = flat(d, R)
        if (len(f) < 250) return false
        F = unit(f)
        up = unit(calTmp)
        calibrated = true
        for (let i = 0; i < 3; i++) g0[i] = calTmp[i]
        store()
        return true
    }

    // ---------- compass ----------
    export function compassUpdate(dt: number) {
        if (real) {
            compass.update()
            m = [compass.axis(0) - off[0], compass.axis(1) - off[1], compass.axis(2) - off[2]]
            field = Math.round(len(m))
            if (!compassReady) return
            // heading of the top edge: north straight ahead is 0, north to the left is 90.
            // No tilt correction: the up/down part of the console's own magnet offset
            // can't be found lying flat, and correcting for tilt would mix it in. Near
            // the equator the Earth's field is mostly level, so held roughly flat this
            // is the more accurate way.
            const deg = Math.atan2(-dot(m, cr), dot(m, cf)) * 180 / Math.PI
            smooth(deg)
        } else {
            let turn = 0
            let mag = 0
            if (forced) {
                vh = fH
                vmag = fMag
            } else {
                if (controller.left.isPressed()) turn = -1
                if (controller.right.isPressed()) turn = 1
                vh += turn * dt * 0.09
                mag = controller.up.isPressed() ? 1 : 0
                vmag = approach(vmag, mag * 900, dt * 1.2)
            }
            vh = (vh % 360 + 360) % 360
            heading = Math.round(vh) % 360
            field = 330 + Math.round(vmag)
        }
    }

    function smooth(deg: number) {
        const r = deg * Math.PI / 180
        hc += (Math.cos(r) - hc) * 0.3
        hs += (Math.sin(r) - hs) * 0.3
        let d = Math.round(Math.atan2(hs, hc) * 180 / Math.PI)
        if (d < 0) d += 360
        heading = d % 360
    }

    /** the smoothed accelerometer reading (sensor axes, milli-g) */
    export function gravity(): number[] { return [g[0], g[1], g[2]] }

    /** raw magnetometer reading, no offset (the pretend one: a field turning with the heading) */
    export function rawField(): number[] {
        if (!real) {
            const r = vh * Math.PI / 180
            return [-Math.round(Math.sin(r) * 300), Math.round(Math.cos(r) * 300), 0]
        }
        compass.update()
        return [compass.axis(0), compass.axis(1), compass.axis(2)]
    }

    /** the compass frame from gravity while the console lies flat (summed readings).
     *  The reading points up, so it moves AGAINST the side that goes down: right = -R. */
    export function compassFrame(gs: number[]) {
        if (!real) return
        const n = unit(gs)
        if (!n) return
        let r = unit(flat([-R[0], -R[1], -R[2]], n))
        if (!r) r = [1, 0, 0]
        let f = unit(flat(flat([-F[0], -F[1], -F[2]], n), r))
        if (!f) f = [0, 1, 0]
        cr = r
        cf = f
    }

    /** a raw reading in the flat plane: [along the right edge, along the top edge] */
    export function project(m: number[]): number[] {
        if (!real) return [m[0], m[1]]
        return [dot(m, cr), dot(m, cf)]
    }

    /** the turn is done: the middle of the circle (in the flat plane) is the offset.
     *  The up/down part of the offset can't be seen lying flat; it is removed
     *  with the up/down part of the field anyway. */
    export function setCompassCentre(c0: number, c1: number) {
        if (real) for (let i = 0; i < 3; i++) off[i] = c0 * cr[i] + c1 * cf[i]
        compassReady = true
        store()
    }

    /** angle (degrees) from a to b, -180..180 */
    export function diff(a: number, b: number): number {
        let d = (b - a) % 360
        if (d > 180) d -= 360
        if (d < -180) d += 360
        return d
    }

    // ---------- kept in flash (one set for the console, not per player) ----------
    const KEY = "bq_m"
    function store() {
        const v = R.concat(F).concat(up).concat(off).concat(cr).concat(cf)
        for (let i = 0; i < v.length; i++) settings.writeNumber(KEY + i, Math.round(v[i] * 1000))
        settings.writeNumber(KEY + "c", (calibrated ? 1 : 0) + (compassReady ? 2 : 0))
    }

    function load() {
        if (!real || !settings.exists(KEY + "c")) return
        const flags = settings.readNumber(KEY + "c")
        const v: number[] = []
        for (let i = 0; i < 18; i++) v.push(settings.exists(KEY + i) ? settings.readNumber(KEY + i) / 1000 : 0)
        R = [v[0], v[1], v[2]]
        F = [v[3], v[4], v[5]]
        up = [v[6], v[7], v[8]]
        off = [v[9], v[10], v[11]]
        cr = [v[12], v[13], v[14]]
        cf = [v[15], v[16], v[17]]
        calibrated = (flags & 1) != 0 && len(R) > 0.5 && len(F) > 0.5 && len(up) > 0.5
        compassReady = calibrated && (flags & 2) != 0 && len(cr) > 0.5 && len(cf) > 0.5
    }
}
