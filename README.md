# BIT:QUEST: learn the micro:bit on the ARCADE:BIT

A single-player adventure for ages 8-10 on the **Cytron ARCADE:BIT** (micro:bit V2, MakeCode Arcade).
Bitty the robot guides the player through 7 worlds and 32 levels. Each world teaches one part of
the micro:bit using the real hardware. English and Bahasa Melayu. About 1.5-2 hours of play.

**Status: milestone 1 of 4.** The home screen, the players, the map, the level flow and
**World 1 (Button Town, 5 levels)** are playable. Worlds 2-7 show "Coming soon".

| Home | Bahasa Melayu | Players | Pick a robot |
|---|---|---|---|
| ![](docs/screenshots/01_home.png) | ![](docs/screenshots/02_home_bm.png) | ![](docs/screenshots/03_slots.png) | ![](docs/screenshots/04_avatar.png) |
| **Worlds** | **Levels** | **Lesson** | **Activity** |
| ![](docs/screenshots/05_worlds.png) | ![](docs/screenshots/06_levels.png) | ![](docs/screenshots/07_lesson1.png) | ![](docs/screenshots/10_press_A.png) |
| **Feedback** | **Quiz** | **Quiz answered** | **Stars** |
| ![](docs/screenshots/11_good.png) | ![](docs/screenshots/13_quiz.png) | ![](docs/screenshots/15_quiz_right.png) | ![](docs/screenshots/16_result.png) |
| **Reaction game** | **Pause (MENU)** | **Worlds in BM** | **Hold game in BM** |
| ![](docs/screenshots/19_react_now.png) | ![](docs/screenshots/21_pause.png) | ![](docs/screenshots/27_worlds_bm.png) | ![](docs/screenshots/31_hold_oops_bm.png) |

## Files

| File | What it is |
|---|---|
| `BitQuest-ARCADEBIT.hex` | Ready to flash: copy it to the MICROBIT drive |
| `app.ts` | Screens and flow: home, players, worlds, levels, lesson, quiz, results, pause, teacher mode |
| `levels.ts` | The 7 worlds and 32 levels: names, activity settings, lessons and quizzes (EN + BM) |
| `act.ts`, `act_*.ts` | The hands-on activities (`act_buttons.ts` = World 1) |
| `save.ts` | 3 player slots, stars packed 2 bits per level, teacher unlock |
| `txt.ts` | Language switch `T(english, malay)` and word wrap |
| `ui.ts` | Drawing helpers, tiny 3x5 font, lesson pictures |
| `art.ts`, `logo.ts`, `sfx.ts`, `leds.ts` | Colours and sprites, the Cytron Education logo, sounds, the 5x5 LEDs |
| `assets/cytron-education-logo.png` | Logo source; `tools/make_logo.py` turns it into `logo.ts` |
| `tests/` | Node logic tests, simulator steps and test hooks |
| `tools/` | Logo and font generators, local simulator test, screenshot crop and contact sheets |

## Playing

* **Home:** Play, or switch the language (English / Bahasa Melayu).
* **Players:** 3 save slots. A new player picks a robot colour. MENU deletes a player (with a confirmation).
* **Worlds and levels:** finishing a level (1-3 stars) opens the next one.
* **Each level:** a short lesson with Bitty, the activity, then a quiz.
  * Stars come from mistakes in the activity.
  * A wrong first quiz answer costs one star; you can then try again.
  * The best result is kept.
* **MENU in a level:** pause, start again, or go back to the map.
* **Teacher mode:** press MENU on the worlds screen to open every level for that player, e.g. for a class demo.

| World | Teaches | Status |
|---|---|---|
| 1 Button Town | Inputs: buttons A, B, A+B, tap vs hold, counting (variables), reaction time with the LEDs | playable |
| 2 LED City | The 5x5 LEDs, x/y coordinates, icons, letters | coming |
| 3 Sound Valley | Speaker, pitch, rhythm, tunes | coming |
| 4 Tilt Mountain | Accelerometer: tilt and shake | coming |
| 5 Magnet Cave | Compass and magnetometer | coming |
| 6 Radio Island | Radio messages, groups, codes, signal strength | coming |
| 7 Code Lab | Building small programs from tiles | coming |

## How it is built

* MakeCode Arcade TypeScript with the template's `hw/arcadebit` package, unchanged and checksum-checked.
* Drawing uses one persistent 160x128 canvas, redrawn only when something changes.
* The bottom 8 px hold the controls help line; it only shows on the ARCADE:BIT, not in the simulator.
* Every sentence is `txt.T("English", "Bahasa Melayu")`, so both languages stay side by side.
* Build: `npm run build` (needs `node_modules` linked to `~/arcadebit-toolchain`, see the skill's `toolchain.md`).
  GitHub Actions builds and tests every push too.
* Logo: `tools/.venv/bin/python tools/make_logo.py 140` (needs a venv with Pillow).

## Tests

| Test | How | Result |
|---|---|---|
| Word wrap, save packing (3,000 random cases), unlock rules, saved stars | `node tests/logic.test.js . node_modules/pxt-core/built/web/typescript.js` | Pass |
| Every name, lesson page and quiz fits on screen, in English **and** BM | same | Pass (644 checks) |
| World 1 activities: perfect play gives 3 stars, random button mashing never crashes or draws off-screen, still finishable | same, both languages | Pass |
| Whole flow in the simulator: home, language, new player, map, lesson, activity, quiz, stars, pause, teacher mode, BM screens | `sh tools/simtest.sh`, 31 screenshots checked by eye | Pass |
| Hardware build | `npm run build` (cloud C++ cache) | Pass |
| Played on a real ARCADE:BIT (LEDs, sound, buttons) | | **Not tested yet** |
| Bahasa Melayu wording checked by a native speaker | | **Not yet** |

© 2026 Cytron Technologies Sdn Bhd. All rights reserved.
