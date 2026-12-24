// ============================================================
//  Screens and flow:
//  HOME -> SLOTS (3 players) -> [AVATAR for a new player] -> WORLDS
//  -> LEVELS -> LESSON -> ACTIVITY -> QUIZ -> RESULT -> next level
//  MENU pauses a level; on the worlds screen it opens teacher mode.
//  Drawing: one persistent 160x128 canvas, redrawn only when
//  `dirty` (or the activity's dirty flag) is set.
// ============================================================

namespace app {
    const M_HOME = 0
    const M_SLOTS = 1
    const M_AVATAR = 2
    const M_WORLDS = 3
    const M_LEVELS = 4
    const M_LESSON = 5
    const M_ACT = 6
    const M_QUIZ = 7
    const M_RESULT = 8
    const M_PAUSE = 9
    const M_CONFIRM = 10

    const C_ERASE = 1
    const C_UNLOCK = 2

    export const VERSION = "0.2"

    let mode = M_HOME
    let modeAt = 0
    let canvas: Image = null
    let dirty = true
    let lastT = 0
    let animUntil = 0          // keep redrawing (blinking pictures) until then

    let sel = 0                // selection on the current menu screen
    let world = 0
    let level = 0
    let page = 0
    let pages: string[] = []
    let activity: Activity = null
    let quizQ: string[] = []
    let quizOrder: number[] = []
    let quizSel = 0
    let quizTried: boolean[] = []
    let quizWrong = false
    let quizDone = false
    let resultStars = 0
    let resultBest = false
    let pauseSel = 0
    let confirmWhat = 0
    let confirmSel = 0
    let confirmBack = M_HOME
    let toastText = ""
    let toastUntil = 0

    // ============================================================
    export function init() {
        canvas = image.create(160, 128)
        save.loadLang()
        lastT = game.runtime()
        scene.setBackgroundColor(art.BG)
        scene.createRenderable(0, function (t: Image, cam: scene.Camera) { draw(t) })
        game.onUpdate(update)
        const route = function (btn: controller.Button, code: number) {
            btn.onEvent(ControllerButtonEvent.Pressed, function () { onButton(code) })
        }
        route(controller.A, act.BTN_A)
        route(controller.B, act.BTN_B)
        route(controller.up, act.BTN_UP)
        route(controller.down, act.BTN_DOWN)
        route(controller.left, act.BTN_LEFT)
        route(controller.right, act.BTN_RIGHT)
        controller.A.onEvent(ControllerButtonEvent.Released, function () { onButton(act.BTN_A_UP) })
        controller.B.onEvent(ControllerButtonEvent.Released, function () { onButton(act.BTN_B_UP) })
        controller.menu.onEvent(ControllerButtonEvent.Pressed, onMenu)
        setMode(M_HOME)
    }

    function setMode(m: number) {
        mode = m
        modeAt = game.runtime()
        dirty = true
        if (m == M_HOME || m == M_SLOTS || m == M_AVATAR || m == M_WORLDS || m == M_LEVELS || m == M_LESSON)
            leds.show(art.LED_SMILE)
        else if (m == M_QUIZ) leds.show(art.LED_QUESTION)
        else if (m == M_RESULT) leds.show(art.LED_STAR)
    }

    function toast(s: string) {
        toastText = s
        toastUntil = game.runtime() + 1600
        dirty = true
    }

    function worldStars(w: number): number {
        let t = 0
        for (let L = levels.WORLD_START[w]; L < levels.WORLD_START[w + 1]; L++) t += save.stars[L]
        return t
    }

    function worldOpen(w: number): boolean {
        return save.unlocked(save.stars, levels.WORLD_START[w], save.allOpen)
    }

    function worldSize(w: number): number {
        return levels.WORLD_START[w + 1] - levels.WORLD_START[w]
    }

    // ============================================================
    //  Buttons
    // ============================================================
    function onButton(b: number) {
        if (mode == M_ACT) {
            if (activity != null && !activity.done) activity.button(b)
            return
        }
        if (b == act.BTN_A_UP || b == act.BTN_B_UP) return
        const up = b == act.BTN_UP
        const down = b == act.BTN_DOWN
        const left = b == act.BTN_LEFT
        const right = b == act.BTN_RIGHT
        const A = b == act.BTN_A
        const B = b == act.BTN_B

        if (mode == M_HOME) {
            if (up || down) { sel = 1 - sel; sfx.move(); dirty = true }
            else if (A && sel == 0) { sfx.select(); sel = 0; setMode(M_SLOTS) }
            else if ((A || left || right) && sel == 1) {
                txt.lang = 1 - txt.lang
                save.saveLang()
                sfx.select()
                dirty = true
            }
        } else if (mode == M_SLOTS) {
            if (up) { sel = (sel + save.NSLOTS - 1) % save.NSLOTS; sfx.move(); dirty = true }
            else if (down) { sel = (sel + 1) % save.NSLOTS; sfx.move(); dirty = true }
            else if (B) { sfx.back(); sel = 0; setMode(M_HOME) }
            else if (A) {
                sfx.select()
                if (save.used(sel)) {
                    save.open(sel)
                    world = levels.worldOf(save.nextLevel(save.stars))
                    setMode(M_WORLDS)
                } else {
                    save.slot = sel
                    sel = 0
                    setMode(M_AVATAR)
                }
            }
        } else if (mode == M_AVATAR) {
            const n = art.AVATARS.length
            if (left) { sel = (sel + n - 1) % n; sfx.move(); dirty = true }
            else if (right) { sel = (sel + 1) % n; sfx.move(); dirty = true }
            else if (up || down) { sel = (sel + 3) % n; sfx.move(); dirty = true }
            else if (B) { sfx.back(); sel = save.slot; setMode(M_SLOTS) }
            else if (A) {
                save.create(save.slot, sel)
                sfx.win()
                world = 0
                setMode(M_WORLDS)
            }
        } else if (mode == M_WORLDS) {
            if (up) { world = (world + levels.NWORLDS - 1) % levels.NWORLDS; sfx.move(); dirty = true }
            else if (down) { world = (world + 1) % levels.NWORLDS; sfx.move(); dirty = true }
            else if (B) { sfx.back(); sel = save.slot; setMode(M_SLOTS) }
            else if (A) {
                if (!worldOpen(world)) {
                    sfx.locked()
                    toast(txt.T("Locked! Finish the world before.", "Berkunci! Habiskan dunia sebelum ini."))
                } else {
                    sfx.select()
                    // start on the first level of this world that still needs stars
                    level = levels.WORLD_START[world]
                    for (let L = levels.WORLD_START[world]; L < levels.WORLD_START[world + 1]; L++)
                        if (save.stars[L] == 0) { level = L; break }
                    setMode(M_LEVELS)
                }
            }
        } else if (mode == M_LEVELS) {
            const first = levels.WORLD_START[world]
            const last = levels.WORLD_START[world + 1] - 1
            if (left && level > first) { level--; sfx.move(); dirty = true }
            else if (right && level < last) { level++; sfx.move(); dirty = true }
            else if (B) { sfx.back(); setMode(M_WORLDS) }
            else if (A) {
                if (!save.unlocked(save.stars, level, save.allOpen) || !levels.ready(level)) {
                    sfx.locked()
                } else {
                    sfx.select()
                    startLesson()
                }
            }
        } else if (mode == M_LESSON) {
            if (A || right) {
                sfx.select()
                if (page < pages.length - 1) { page++; dirty = true; animUntil = game.runtime() + 60000 }
                else startActivity()
            } else if (B || left) {
                sfx.back()
                if (page > 0) { page--; dirty = true }
                else setMode(M_LEVELS)
            }
        } else if (mode == M_QUIZ) {
            if (quizDone) {
                if (A) finishLevel()
                return
            }
            if (up) { quizSel = (quizSel + 2) % 3; sfx.move(); dirty = true }
            else if (down) { quizSel = (quizSel + 1) % 3; sfx.move(); dirty = true }
            else if (A && !quizTried[quizSel]) {
                quizTried[quizSel] = true
                if (quizOrder[quizSel] == 0) {
                    quizDone = true
                    sfx.good()
                    leds.show(art.LED_TICK)
                } else {
                    quizWrong = true
                    sfx.bad()
                    leds.flash(art.LED_CROSS, 500)
                }
                dirty = true
            }
        } else if (mode == M_RESULT) {
            if (A) {
                sfx.select()
                const next = level + 1
                if (next < levels.N && levels.ready(next)) {
                    level = next
                    world = levels.worldOf(level)
                    startLesson()
                } else {
                    world = levels.worldOf(Math.min(next, levels.N - 1))
                    setMode(M_WORLDS)
                }
            } else if (B) { sfx.back(); setMode(M_LEVELS) }
        } else if (mode == M_PAUSE) {
            if (up) { pauseSel = (pauseSel + 2) % 3; sfx.move(); dirty = true }
            else if (down) { pauseSel = (pauseSel + 1) % 3; sfx.move(); dirty = true }
            else if (B) { mode = M_ACT; dirty = true; activity.dirty = true }
            else if (A) {
                sfx.select()
                if (pauseSel == 0) { mode = M_ACT; dirty = true; activity.dirty = true }
                else if (pauseSel == 1) startActivity()
                else setMode(M_LEVELS)
            }
        } else if (mode == M_CONFIRM) {
            if (left || right || up || down) { confirmSel = 1 - confirmSel; sfx.move(); dirty = true }
            else if (B) { sfx.back(); setMode(confirmBack) }
            else if (A) {
                if (confirmSel == 1) {
                    if (confirmWhat == C_ERASE) {
                        save.erase(sel)
                        toast(txt.T("Player deleted.", "Pemain dipadam."))
                    } else if (confirmWhat == C_UNLOCK) {
                        save.openAll()
                        toast(txt.T("All levels are open.", "Semua tahap dibuka."))
                    }
                    sfx.select()
                } else sfx.back()
                setMode(confirmBack)
            }
        }
    }

    function onMenu() {
        if (mode == M_ACT) {
            pauseSel = 0
            mode = M_PAUSE
            sfx.select()
            dirty = true
        } else if (mode == M_PAUSE) {
            mode = M_ACT
            dirty = true
            activity.dirty = true
        } else if (mode == M_SLOTS && save.used(sel)) {
            confirmWhat = C_ERASE
            confirmSel = 0
            confirmBack = M_SLOTS
            setMode(M_CONFIRM)
        } else if (mode == M_WORLDS && !save.allOpen) {
            confirmWhat = C_UNLOCK
            confirmSel = 0
            confirmBack = M_WORLDS
            setMode(M_CONFIRM)
        }
    }

    // ============================================================
    //  Level flow
    // ============================================================
    function startLesson() {
        pages = levels.lesson(level)
        page = 0
        animUntil = game.runtime() + 60000
        setMode(M_LESSON)
    }

    function startActivity() {
        activity = act.make(level)
        activity.start()
        setMode(M_ACT)
    }

    function startQuiz() {
        quizQ = levels.quiz(level)
        quizOrder = [0, 1, 2]
        for (let i = 2; i > 0 && !act.testMode; i--) {
            const j = Math.randomRange(0, i)
            const t = quizOrder[i]
            quizOrder[i] = quizOrder[j]
            quizOrder[j] = t
        }
        quizTried = [false, false, false]
        quizSel = 0
        quizWrong = false
        quizDone = false
        setMode(M_QUIZ)
    }

    function finishLevel() {
        resultStars = Math.max(1, activity.stars - (quizWrong ? 1 : 0))
        resultBest = save.record(level, resultStars)
        sfx.fanfare()
        setMode(M_RESULT)
    }

    // ============================================================
    //  Update
    // ============================================================
    function update() {
        const now = game.runtime()
        const dt = Math.min(100, now - lastT)
        lastT = now
        leds.update()
        if (mode == M_ACT && activity != null) {
            activity.update(now, dt)
            if (activity.done) {
                sfx.win()
                startQuiz()
            }
        }
        if (toastText.length > 0 && now >= toastUntil) {
            toastText = ""
            dirty = true
        }
    }

    // ============================================================
    //  Drawing
    // ============================================================
    let lastAnim = 0
    function draw(t: Image) {
        const now = game.runtime()
        if (now < animUntil && now - lastAnim > 200) { lastAnim = now; if (mode == M_LESSON) dirty = true }
        const actDirty = (mode == M_ACT) && activity != null && activity.dirty
        if (dirty || actDirty) {
            dirty = false
            const c = canvas
            if (mode == M_HOME) drawHome(c)
            else if (mode == M_SLOTS) drawSlots(c)
            else if (mode == M_AVATAR) drawAvatar(c)
            else if (mode == M_WORLDS) drawWorlds(c)
            else if (mode == M_LEVELS) drawLevels(c)
            else if (mode == M_LESSON) drawLesson(c)
            else if (mode == M_ACT) { activity.dirty = false; activity.draw(c) }
            else if (mode == M_QUIZ) drawQuiz(c)
            else if (mode == M_RESULT) drawResult(c)
            else if (mode == M_PAUSE) drawPause(c)
            else if (mode == M_CONFIRM) drawConfirm(c)
            if (toastText.length > 0) {
                ui.panel(c, 6, 98, 148, 20, art.ORANGE)
                ui.paraCenter(c, toastText, toastText.length > 24 ? 99 : 104, 24, art.WHITE, 9)
            }
        }
        t.drawImage(canvas, 0, 0)
    }

    function menuItem(c: Image, s: string, y: number, on: boolean) {
        if (on) {
            ui.panel(c, 22, y - 2, 116, 12, art.BLUE)
            ui.print(c, ">", 26, y, art.YELLOW)
        }
        ui.center(c, s, y, on ? art.WHITE : art.LIGHT)
    }

    function drawHome(c: Image) {
        c.fill(art.BG)
        ui.panel(c, 4, 3, 152, 44, art.WHITE)
        c.drawTransparentImage(logo.IMG, 10, 5)
        c.print("BIT", 26, 51, art.ORANGE, ui.BIG)
        c.print(":QUEST", 62, 51, art.WHITE, ui.BIG)
        ui.center(c, txt.T("Learn how computers work!", "Jom belajar komputer!"), 69, art.SKY)
        menuItem(c, txt.T("Play", "Main"), 82, sel == 0)
        menuItem(c, txt.T("Language: English", "Bahasa: Melayu"), 95, sel == 1)
        ui.tinyCenter(c, "\u00A9 2026 Cytron Technologies Sdn Bhd.", 107, art.LIGHT)
        ui.tinyCenter(c, "All rights reserved.", 114, art.LIGHT)
        ui.tiny(c, "V" + VERSION, 141, 114, art.GREY)
        ui.help(c, txt.T("UP/DOWN: CHOOSE   A: OK", "ATAS/BAWAH: PILIH   A: OK"))
    }

    function drawSlots(c: Image) {
        c.fill(art.BG)
        ui.header(c, txt.T("Who is playing?", "Siapa yang main?"), "")
        for (let s = 0; s < save.NSLOTS; s++) {
            const y = 16 + s * 34
            const on = s == sel
            ui.panel(c, 6, y, 148, 30, on ? art.BLUE : art.PANEL)
            if (save.used(s)) {
                c.drawTransparentImage(art.bitty(art.AVATARS[save.colour(s)]), 12, y + 7)
                const st = save.loadStars(s)
                ui.print(c, txt.T("Player ", "Pemain ") + (s + 1), 36, y + 5, art.WHITE)
                c.drawTransparentImage(art.STAR, 36, y + 17)
                ui.print(c, save.total(st) + "/" + (levels.N * 3), 46, y + 17, art.YELLOW)
                ui.print(c, txt.T("World ", "Dunia ") + (levels.worldOf(save.nextLevel(st)) + 1), 100, y + 17, art.SKY)
            } else {
                ui.print(c, txt.T("+ New player", "+ Pemain baru"), 36, y + 11, on ? art.WHITE : art.LIGHT)
            }
        }
        ui.help(c, txt.T("A: PLAY  B: BACK  MENU: DELETE", "A: MAIN  B: KEMBALI  MENU: PADAM"))
    }

    function drawAvatar(c: Image) {
        c.fill(art.BG)
        ui.header(c, txt.T("Pick your robot", "Pilih robot kamu"), "")
        for (let i = 0; i < art.AVATARS.length; i++) {
            const x = 22 + (i % 3) * 42
            const y = 20 + Math.idiv(i, 3) * 42
            if (i == sel) ui.panel(c, x - 2, y - 2, 38, 38, art.YELLOW)
            ui.panel(c, x, y, 34, 34, art.PANEL)
            c.drawTransparentImage(art.bitty(art.AVATARS[i]).doubled(), x + 1, y + 1)
        }
        ui.center(c, txt.T("This is you!", "Ini kamu!"), 106, art.LIGHT)
        ui.help(c, txt.T("ARROWS: CHOOSE  A: OK  B: BACK", "ANAK PANAH: PILIH  A: OK  B: KEMBALI"))
    }

    function drawWorlds(c: Image) {
        c.fill(art.BG)
        ui.header(c, txt.T("Player ", "Pemain ") + (save.slot + 1), save.total(save.stars) + "/" + (levels.N * 3))
        c.drawTransparentImage(art.STAR, 157 - (save.total(save.stars) + "/" + (levels.N * 3)).length * 6 - 9, 2)
        for (let w = 0; w < levels.NWORLDS; w++) {
            const y = 14 + w * 15
            const on = w == world
            const open = worldOpen(w)
            if (on) ui.panel(c, 2, y, 156, 14, art.BLUE)
            ui.panel(c, 5, y + 2, 10, 10, open ? art.WORLD_COLOURS[w] : art.GREY)
            ui.print(c, "" + (w + 1), 8, y + 3, art.WHITE)
            ui.print(c, levels.worldName(w), 20, y + 3, open ? art.WHITE : art.GREY)
            if (open) {
                const s = worldStars(w) + "/" + (worldSize(w) * 3)
                ui.print(c, s, 156 - s.length * 6, y + 3, art.YELLOW)
            } else c.drawTransparentImage(art.LOCK, 148, y + 3)
        }
        ui.help(c, txt.T("A: OPEN  B: PLAYERS  MENU: TEACHER", "A: BUKA  B: PEMAIN  MENU: GURU"))
    }

    function drawLevels(c: Image) {
        c.fill(art.BG)
        ui.header(c, (world + 1) + ". " + levels.worldName(world), "")
        const first = levels.WORLD_START[world]
        const n = worldSize(world)
        const x0 = 80 - (n - 1) * 14
        for (let i = 0; i < n; i++) {
            const L = first + i
            const x = x0 + i * 28
            const open = save.unlocked(save.stars, L, save.allOpen)
            if (L == level) c.fillCircle(x, 36, 13, art.WHITE)
            c.fillCircle(x, 36, 11, open ? art.WORLD_COLOURS[world] : art.PANEL)
            if (open) ui.print(c, "" + (i + 1), x - 2, 32, art.WHITE)
            else c.drawTransparentImage(art.LOCK, x - 3, 32)
            if (save.stars[L] > 0) {
                for (let k = 0; k < 3; k++)
                    c.fillRect(x - 7 + k * 6, 52, 4, 4, k < save.stars[L] ? art.YELLOW : art.GREY)
            }
        }
        ui.paraCenter(c, levels.name(level), 64, 24, art.WHITE, 10)
        ui.stars(c, 67, 78, save.stars[level])
        if (!levels.ready(level)) ui.center(c, txt.T("Coming soon!", "Akan datang!"), 94, art.ORANGE)
        else if (!save.unlocked(save.stars, level, save.allOpen))
            ui.center(c, txt.T("Locked", "Berkunci"), 94, art.GREY)
        else ui.center(c, txt.T("Press A to play", "Tekan A untuk main"), 94, art.GREEN)
        ui.help(c, txt.T("LEFT/RIGHT: LEVEL  A: PLAY  B: BACK", "KIRI/KANAN: TAHAP  A: MAIN  B: KEMBALI"))
    }

    function drawLesson(c: Image) {
        c.fill(art.BG)
        ui.header(c, levels.name(level), (page + 1) + "/" + pages.length)
        let s = pages[page]
        let pic = 0
        if (s.charAt(0) == "@") {
            pic = s.charCodeAt(1) - 48
            s = s.substr(3)
        }
        if (pic > 0) {
            ui.picture(c, pic, 15)
            ui.panel(c, 3, 69, 154, 50, art.PANEL)
            ui.para(c, s, 7, 72, ui.CHARS, art.WHITE, 9)
        } else {
            ui.panel(c, 3, 15, 154, 104, art.PANEL)
            ui.para(c, s, 7, 19, ui.CHARS, art.WHITE, 10)
            c.drawTransparentImage(art.bitty(art.AVATARS[save.colour(save.slot)]), 138, 100)
        }
        const last = page == pages.length - 1
        ui.help(c, last ? txt.T("A: START!  B: BACK", "A: MULA!  B: KEMBALI") : txt.T("A: NEXT  B: BACK", "A: SETERUSNYA  B: KEMBALI"))
    }

    function drawQuiz(c: Image) {
        c.fill(art.BG)
        if (quizDone) {
            c.fillRect(0, 0, 160, 12, art.GREEN)
            ui.print(c, txt.T("Correct! Well done!", "Betul! Bagus!"), 3, 2, art.WHITE)
        } else ui.header(c, txt.T("Quiz", "Kuiz"), "?")
        ui.para(c, quizQ[0], 5, 16, 25, art.WHITE, 10)
        for (let i = 0; i < 3; i++) {
            const y = 58 + i * 20
            const right = quizOrder[i] == 0
            let fill = art.PANEL
            if (quizTried[i]) fill = right ? art.GREEN : art.RED
            else if (i == quizSel && !quizDone) fill = art.BLUE
            ui.panel(c, 6, y, 148, 17, fill)
            if (i == quizSel && !quizDone) ui.print(c, ">", 10, y + 5, art.YELLOW)
            ui.print(c, quizQ[1 + quizOrder[i]], 20, y + 5, quizTried[i] && !right ? art.LIGHT : art.WHITE)
        }
        ui.help(c, quizDone ? txt.T("A: CONTINUE", "A: TERUSKAN") : txt.T("UP/DOWN: CHOOSE  A: ANSWER", "ATAS/BAWAH: PILIH  A: JAWAB"))
    }

    function drawResult(c: Image) {
        c.fill(art.BG)
        ui.header(c, levels.name(level), "")
        ui.centerBig(c, txt.T("WELL DONE!", "SYABAS!"), 18, art.YELLOW)
        ui.bigStars(c, 40, resultStars)
        if (resultBest) ui.center(c, txt.T("New best!", "Rekod baru!"), 74, art.GREEN)
        const next = level + 1
        let msg = ""
        if (next >= levels.N) msg = txt.T("You finished BIT:QUEST!", "Kamu tamatkan BIT:QUEST!")
        else if (levels.worldOf(next) != levels.worldOf(level))
            msg = txt.T("New world: ", "Dunia baru: ") + levels.worldName(levels.worldOf(next)) + "!"
        if (msg.length > 0) ui.paraCenter(c, msg, 86, 25, art.SKY, 10)
        c.drawTransparentImage(art.bitty(art.AVATARS[save.colour(save.slot)]), 72, 100)
        ui.help(c, txt.T("A: NEXT  B: LEVELS", "A: SETERUSNYA  B: TAHAP"))
    }

    function drawPause(c: Image) {
        activity.draw(c)
        ui.panel(c, 20, 24, 120, 76, art.PANEL)
        ui.frame(c, 20, 24, 120, 76, art.WHITE)
        ui.center(c, txt.T("Paused", "Rehat"), 30, art.YELLOW)
        menuItem(c, txt.T("Continue", "Teruskan"), 48, pauseSel == 0)
        menuItem(c, txt.T("Start again", "Mula semula"), 64, pauseSel == 1)
        menuItem(c, txt.T("Back to map", "Kembali ke peta"), 80, pauseSel == 2)
        ui.help(c, txt.T("A: OK  B/MENU: CONTINUE", "A: OK  B/MENU: TERUSKAN"))
    }

    function drawConfirm(c: Image) {
        c.fill(art.BG)
        const q = confirmWhat == C_ERASE
            ? txt.T("Delete Player ", "Padam Pemain ") + (sel + 1) + txt.T(" and all their stars?", " dan semua bintangnya?")
            : txt.T("Teacher mode: open all levels for this player?", "Mod guru: buka semua tahap untuk pemain ini?")
        ui.panel(c, 8, 20, 144, 84, art.PANEL)
        ui.paraCenter(c, q, 30, 22, art.WHITE, 10)
        ui.panel(c, 26, 80, 46, 16, confirmSel == 0 ? art.BLUE : art.BG)
        ui.panel(c, 88, 80, 46, 16, confirmSel == 1 ? art.RED : art.BG)
        ui.print(c, txt.T("No", "Tidak"), 49 - txt.T("No", "Tidak").length * 3, 84, art.WHITE)
        ui.print(c, txt.T("Yes", "Ya"), 111 - txt.T("Yes", "Ya").length * 3, 84, art.WHITE)
        ui.help(c, txt.T("LEFT/RIGHT: CHOOSE  A: OK", "KIRI/KANAN: PILIH  A: OK"))
    }
}
