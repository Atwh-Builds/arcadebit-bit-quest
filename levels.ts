// ============================================================
//  The 7 worlds and 32 levels: names, activity kind and its
//  settings, the lesson pages and the quiz of every level.
//  Lesson page format: "@n " at the start shows picture n
//  (ui.PIC_*). Quiz format: [question, right answer, wrong, wrong];
//  the answers are shuffled on screen.
// ============================================================

namespace levels {
    // activity kinds (act.make builds them)
    export const K_PRESS = 1      // p1 prompts, p2 1 = also A+B
    export const K_REACT = 2      // p1 rounds
    export const K_COUNT = 3      // p1 rounds, p2 biggest number
    export const K_HOLD = 4       // p1 rounds
    export const K_DRAW = 10
    export const K_XY = 11
    export const K_LEDMATCH = 12
    export const K_LEDWORD = 13
    export const K_PITCH = 20
    export const K_ECHO = 21
    export const K_SFXMATCH = 22
    export const K_COMPOSE = 23
    export const K_TILTDIR = 30
    export const K_BUBBLE = 31
    export const K_MAZE = 32
    export const K_SHAKE = 33
    export const K_CATCH = 34
    export const K_CALIB = 40
    export const K_NORTH = 41
    export const K_NESW = 42
    export const K_MAGNET = 43
    export const K_RADIOSEND = 50
    export const K_GROUP = 51
    export const K_DECODE = 52
    export const K_SIGNAL = 53
    export const K_CODE = 60

    export const N = 32
    export const NWORLDS = 7
    // first level of each world, plus the end
    export const WORLD_START = [0, 5, 10, 14, 19, 23, 27, 32]
    export const KIND = [
        K_PRESS, K_REACT, K_COUNT, K_HOLD, K_PRESS,
        K_DRAW, K_XY, K_DRAW, K_LEDMATCH, K_LEDWORD,
        K_PITCH, K_ECHO, K_SFXMATCH, K_COMPOSE,
        K_TILTDIR, K_BUBBLE, K_MAZE, K_SHAKE, K_CATCH,
        K_CALIB, K_NORTH, K_NESW, K_MAGNET,
        K_RADIOSEND, K_GROUP, K_DECODE, K_SIGNAL,
        K_CODE, K_CODE, K_CODE, K_CODE, K_CODE
    ]
    export const P1 = [
        8, 5, 4, 6, 10,
        0, 5, 1, 5, 4,
        6, 5, 5, 0,
        6, 0, 0, 0, 0,
        0, 0, 0, 0,
        0, 0, 0, 0,
        0, 1, 2, 3, 4
    ]
    export const P2 = [
        0, 0, 9, 0, 1,
        0, 0, 0, 0, 0,
        0, 0, 0, 0,
        0, 0, 0, 0, 0,
        0, 0, 0, 0,
        0, 0, 0, 0,
        0, 0, 0, 0, 0
    ]
    /** kinds that are playable in this version (others show "coming soon") */
    export const READY = [K_PRESS, K_REACT, K_COUNT, K_HOLD]

    export function ready(L: number): boolean {
        return READY.indexOf(KIND[L]) >= 0
    }

    export function worldOf(L: number): number {
        let w = 0
        while (w < NWORLDS - 1 && L >= WORLD_START[w + 1]) w++
        return w
    }

    export function worldName(w: number): string {
        switch (w) {
            case 0: return txt.T("Button Town", "Pekan Butang")
            case 1: return txt.T("LED City", "Bandar LED")
            case 2: return txt.T("Sound Valley", "Lembah Bunyi")
            case 3: return txt.T("Tilt Mountain", "Gunung Condong")
            case 4: return txt.T("Magnet Cave", "Gua Magnet")
            case 5: return txt.T("Radio Island", "Pulau Radio")
            default: return txt.T("Code Lab", "Makmal Kod")
        }
    }

    export function name(L: number): string {
        switch (L) {
            case 0: return txt.T("Meet the Buttons", "Kenali Butang")
            case 1: return txt.T("Quick Fingers", "Jari Pantas")
            case 2: return txt.T("Count with A", "Kira dengan A")
            case 3: return txt.T("Tap or Hold", "Tekan atau Tahan")
            case 4: return txt.T("A + B Together", "A + B Bersama")
            case 5: return txt.T("Light It Up", "Nyalakan!")
            case 6: return txt.T("Find the Spot", "Cari Tempatnya")
            case 7: return txt.T("Copy the Icon", "Tiru Ikon")
            case 8: return txt.T("Look at the LEDs", "Lihat Lampu LED")
            case 9: return txt.T("Secret Letters", "Huruf Rahsia")
            case 10: return txt.T("High or Low", "Tinggi atau Rendah")
            case 11: return txt.T("Echo Echo", "Gema Gema")
            case 12: return txt.T("Sound Match", "Padan Bunyi")
            case 13: return txt.T("Make a Tune", "Cipta Lagu")
            case 14: return txt.T("Which Way?", "Ke Mana?")
            case 15: return txt.T("Bubble Level", "Aras Gelembung")
            case 16: return txt.T("Ball Maze", "Bola Sesat")
            case 17: return txt.T("Shake It!", "Goncang!")
            case 18: return txt.T("Star Catcher", "Tangkap Bintang")
            case 19: return txt.T("Earth is a Magnet", "Bumi ialah Magnet")
            case 20: return txt.T("Find North", "Cari Utara")
            case 21: return txt.T("N, E, S, W", "U, T, S, B")
            case 22: return txt.T("Magnet Hunt", "Buru Magnet")
            case 23: return txt.T("Send a Message", "Hantar Mesej")
            case 24: return txt.T("Radio Groups", "Kumpulan Radio")
            case 25: return txt.T("Secret Code", "Kod Rahsia")
            case 26: return txt.T("Hot or Cold", "Panas atau Sejuk")
            case 27: return txt.T("When This Happens", "Bila Ini Berlaku")
            case 28: return txt.T("Step by Step", "Langkah demi Langkah")
            case 29: return txt.T("Loop It", "Ulang Lagi")
            case 30: return txt.T("Sensor Code", "Kod Sensor")
            default: return txt.T("Graduation", "Hari Graduasi")
        }
    }

    // ---------- lessons ----------
    export function lesson(L: number): string[] {
        switch (L) {
            case 0: return [
                txt.T("@1 Hi! I'm Bitty. Inside your ARCADE:BIT is a tiny computer called a micro:bit.",
                    "@1 Hai! Saya Bitty. Di dalam ARCADE:BIT kamu ada komputer kecil bernama micro:bit."),
                txt.T("@2 A micro:bit has two buttons: A and B. Buttons are INPUTS. They tell the computer what you want.",
                    "@2 micro:bit ada dua butang: A dan B. Butang ialah INPUT. Ia memberitahu komputer apa yang kamu mahu."),
                txt.T("Your ARCADE:BIT has A and B buttons too!\n\nMission: press the button I show you. Look at the little lights on the micro:bit too!",
                    "ARCADE:BIT kamu juga ada butang A dan B!\n\nMisi: tekan butang yang saya tunjuk. Lihat juga lampu kecil pada micro:bit!")
            ]
            case 1: return [
                txt.T("@3 The micro:bit has 25 little lights called LEDs. LEDs are OUTPUTS. The computer uses them to show you things.",
                    "@3 micro:bit ada 25 lampu kecil yang dipanggil LED. LED ialah OUTPUT. Komputer guna LED untuk menunjukkan sesuatu."),
                txt.T("Input goes IN to the computer. Output comes OUT of it.\n\nMission: wait for the LEDs to light up, then press A as fast as you can!",
                    "Input masuk KE DALAM komputer. Output keluar DARIPADA komputer.\n\nMisi: tunggu LED menyala, kemudian tekan A secepat mungkin!")
            ]
            case 2: return [
                txt.T("Computers can count! They keep a number in a box called a VARIABLE.",
                    "Komputer boleh mengira! Ia simpan nombor dalam kotak yang dipanggil PEMBOLEH UBAH."),
                txt.T("Each press of A adds 1 to the count. The LEDs show one dot for each.\n\nMission: press A to make the number I ask for, then press B to check.",
                    "Setiap tekan A tambah 1. LED tunjuk satu titik bagi setiap satu.\n\nMisi: tekan A sampai dapat nombor yang saya minta, kemudian tekan B untuk semak.")
            ]
            case 3: return [
                txt.T("A computer knows how LONG you press a button. A quick press is a TAP. Pressing and waiting is a HOLD.",
                    "Komputer tahu berapa LAMA kamu tekan butang. Tekan sekejap ialah TEKAN. Tekan dan tunggu ialah TAHAN."),
                txt.T("Mission: when I say TAP, press A quickly. When I say HOLD, keep A down until the bar is full.",
                    "Misi: bila saya kata TEKAN, tekan A dengan cepat. Bila saya kata TAHAN, tahan A sampai bar penuh.")
            ]
            case 4: return [
                txt.T("@2 You can press A and B at the SAME time. The micro:bit sees this as a third input: A+B!",
                    "@2 Kamu boleh tekan A dan B SERENTAK. micro:bit anggap ini input ketiga: A+B!"),
                txt.T("Mission: press A, B or A+B, just like I show you. Be quick and careful!",
                    "Misi: tekan A, B atau A+B, sama seperti yang saya tunjuk. Cepat dan teliti!")
            ]
            default: return [
                txt.T("This world is still being built. Come back soon!",
                    "Dunia ini masih dibina. Datang lagi nanti!")
            ]
        }
    }

    // ---------- quizzes: [question, right, wrong, wrong] ----------
    export function quiz(L: number): string[] {
        switch (L) {
            case 0: return [
                txt.T("A button tells the computer what you want. A button is an...", "Butang memberitahu komputer apa yang kamu mahu. Butang ialah..."),
                txt.T("Input", "Input"), txt.T("Output", "Output"), txt.T("Battery", "Bateri")]
            case 1: return [
                txt.T("The LEDs show you things. LEDs are...", "LED menunjukkan sesuatu kepada kamu. LED ialah..."),
                txt.T("Outputs", "Output"), txt.T("Inputs", "Input"), txt.T("Buttons", "Butang")]
            case 2: return [
                txt.T("A box where the computer keeps a number is a...", "Kotak tempat komputer simpan nombor ialah..."),
                txt.T("Variable", "Pemboleh ubah"), txt.T("Button", "Butang"), txt.T("Light", "Lampu")]
            case 3: return [
                txt.T("To HOLD a button you...", "Untuk TAHAN butang, kamu..."),
                txt.T("Keep it pressed", "Terus menekannya"), txt.T("Press it fast", "Tekan dengan cepat"), txt.T("Don't touch it", "Tidak sentuh")]
            case 4: return [
                txt.T("How many buttons are on the front of a micro:bit?", "Berapa butang di depan micro:bit?"),
                "2", "5", "25"]
            default: return [
                txt.T("Bitty is a...", "Bitty ialah..."),
                txt.T("Robot", "Robot"), txt.T("Cat", "Kucing"), txt.T("Car", "Kereta")]
        }
    }
}
