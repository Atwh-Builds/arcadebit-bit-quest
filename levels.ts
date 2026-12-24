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
    export const K_DRAW = 10      // p1 0 light the marked LEDs, 1 copy a picture
    export const K_XY = 11        // p1 rounds
    export const K_LEDMATCH = 12  // p1 rounds
    export const K_LEDWORD = 13   // p1 rounds
    export const K_PITCH = 20     // p1 rounds
    export const K_ECHO = 21      // p1 rounds (tunes of 2, 3, 4 notes)
    export const K_SFXMATCH = 22  // p1 rounds
    export const K_COMPOSE = 23   // 2 tunes to copy, then your own
    export const K_TILTDIR = 30   // p1 rounds, p2 1 = always run the tilt set-up
    export const K_BUBBLE = 31    // p1 rounds
    export const K_MAZE = 32      // p1 mazes
    export const K_SHAKE = 33     // p1 rounds
    export const K_CATCH = 34     // p1 stars to catch
    export const K_CALIB = 40     // compass set-up
    export const K_NORTH = 41     // p1 rounds
    export const K_NESW = 42      // p1 rounds
    export const K_MAGNET = 43    // p1 rounds
    export const K_RADIOSEND = 50 // p1 rounds
    export const K_GROUP = 51     // p1 rounds
    export const K_DECODE = 52    // p1 rounds
    export const K_SIGNAL = 53    // p1 beacons
    export const K_CODE = 60      // p1 puzzle set (act_code.ts)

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
    // settings of each level's activity (see the K_ comments and act_*.ts)
    export const P1 = [
        6, 4, 3, 5, 8,
        0, 4, 1, 4, 3,
        5, 3, 4, 0,
        5, 3, 2, 3, 8,
        0, 3, 4, 3,
        3, 3, 3, 2,
        0, 1, 2, 3, 4
    ]
    export const P2 = [
        0, 0, 7, 0, 1,
        0, 0, 0, 0, 0,
        0, 0, 0, 0,
        1, 0, 0, 0, 0,
        0, 0, 0, 0,
        0, 0, 0, 0,
        0, 0, 0, 0, 0
    ]
    /** kinds that are playable in this version (others show "coming soon") */
    export const READY = [K_PRESS, K_REACT, K_COUNT, K_HOLD,
        K_DRAW, K_XY, K_LEDMATCH, K_LEDWORD,
        K_PITCH, K_ECHO, K_SFXMATCH, K_COMPOSE,
        K_TILTDIR, K_BUBBLE, K_MAZE, K_SHAKE, K_CATCH,
        K_CALIB, K_NORTH, K_NESW, K_MAGNET,
        K_RADIOSEND, K_GROUP, K_DECODE, K_SIGNAL,
        K_CODE]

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
            // ----- World 1: Button Town -----
            case 0: return [
                txt.T("@1 Hi! I'm Bitty. Your ARCADE:BIT runs on a tiny computer, a micro:bit. Let's see how it works!",
                    "@1 Hai! Saya Bitty. ARCADE:BIT kamu guna komputer kecil, micro:bit. Jom lihat cara ia bekerja!"),
                txt.T("@2 It has two buttons: A and B. Buttons are INPUTS. They tell the computer what you want.",
                    "@2 Ia ada dua butang: A dan B. Butang ialah INPUT. Ia memberitahu komputer apa yang kamu mahu."),
                txt.T("Your ARCADE:BIT has A and B buttons too!\n\nMission: press the button I show you. Watch the 25 little lights too!",
                    "ARCADE:BIT kamu juga ada butang A dan B!\n\nMisi: tekan butang yang saya tunjuk. Lihat juga 25 lampu kecil itu!")
            ]
            case 1: return [
                txt.T("@3 The 25 little lights are called LEDs. LEDs are OUTPUTS. The computer uses them to show you things.",
                    "@3 25 lampu kecil itu dipanggil LED. LED ialah OUTPUT. Komputer guna LED untuk tunjuk sesuatu."),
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
                txt.T("@2 You can press A and B at the SAME time. The computer sees this as a third input: A+B!",
                    "@2 Kamu boleh tekan A dan B SERENTAK. Komputer anggap ini input ketiga: A+B!"),
                txt.T("Mission: press A, B or A+B, just like I show you. Be quick and careful!",
                    "Misi: tekan A, B atau A+B, sama seperti yang saya tunjuk. Cepat dan teliti!")
            ]
            // ----- World 2: LED City -----
            case 5: return [
                txt.T("@3 Each LED can be ON or OFF. The computer turns them on and off to make pictures.",
                    "@3 Setiap LED boleh HIDUP atau MATI. Komputer hidup dan matikan LED untuk buat gambar."),
                txt.T("Mission: move with the arrows. Press A to turn an LED on or off.\n\nLight up the yellow spots, then press B to check.",
                    "Misi: gerak dengan butang panah. Tekan A untuk hidup atau matikan LED.\n\nNyalakan tempat kuning, kemudian tekan B untuk semak.")
            ]
            case 6: return [
                txt.T("@4 Every LED has an address: x and y. x counts ACROSS from the left. y counts DOWN from the top.",
                    "@4 Setiap LED ada alamat: x dan y. x dikira MELINTANG dari kiri. y dikira KE BAWAH dari atas."),
                txt.T("Computers start counting at 0! So the top left LED is x=0, y=0.\n\nMission: go to the LED I ask for and press A.",
                    "Komputer mula mengira dari 0! Jadi LED kiri atas ialah x=0, y=0.\n\nMisi: pergi ke LED yang saya minta dan tekan A.")
            ]
            case 7: return [
                txt.T("A picture made of dots is called an ICON. A computer saves an icon as a list of ONs and OFFs.",
                    "Gambar yang dibuat daripada titik dipanggil IKON. Komputer simpan ikon sebagai senarai HIDUP dan MATI."),
                txt.T("Mission: copy my icon onto the LEDs. Look carefully at each row, then press B to check.",
                    "Misi: tiru ikon saya pada LED. Lihat setiap baris dengan teliti, kemudian tekan B untuk semak.")
            ]
            case 8: return [
                txt.T("@3 Now the screen won't help you! Only the real LEDs show the picture.",
                    "@3 Sekarang skrin tidak akan bantu! Hanya LED sebenar tunjuk gambar."),
                txt.T("Mission: look at the LEDs on your ARCADE:BIT, then pick the same picture on the screen.",
                    "Misi: lihat LED pada ARCADE:BIT kamu, kemudian pilih gambar yang sama di skrin.")
            ]
            case 9: return [
                txt.T("The LEDs can show letters too, one at a time. A word is shown letter by letter.",
                    "LED juga boleh tunjuk huruf, satu demi satu. Perkataan ditunjuk huruf demi huruf."),
                txt.T("Mission: watch the letters on the LEDs. Which word do they spell?",
                    "Misi: perhatikan huruf pada LED. Perkataan apakah yang dieja?")
            ]
            // ----- World 3: Sound Valley -----
            case 10: return [
                txt.T("@5 Sound is a wobble in the air. Fast wobbles make a HIGH sound. Slow ones make a LOW sound.",
                    "@5 Bunyi ialah getaran udara. Getaran laju buat bunyi TINGGI. Getaran perlahan buat bunyi RENDAH."),
                txt.T("How fast it wobbles is the PITCH. The speaker makes the wobbles.\n\nMission: listen to two sounds. Is the second one higher or lower?",
                    "Kelajuan getaran ialah PIC. Pembesar suara buat getaran itu.\n\nMisi: dengar dua bunyi. Bunyi kedua lebih tinggi atau rendah?")
            ]
            case 11: return [
                txt.T("A TUNE is notes played one after another, in order. Computers follow steps in order too!",
                    "LAGU ialah not yang dimainkan satu demi satu, ikut urutan. Komputer juga ikut langkah mengikut urutan!"),
                txt.T("Mission: Bitty plays a tune on the pads. Play it back in the same order with the arrows.",
                    "Misi: Bitty main lagu pada pad. Main semula ikut urutan yang sama dengan butang panah.")
            ]
            case 12: return [
                txt.T("@5 A sound can change as it plays. It can go UP like a rocket, DOWN like a fall, or stay the SAME.",
                    "@5 Bunyi boleh berubah semasa dimainkan. Ia boleh NAIK seperti roket, TURUN, atau kekal SAMA."),
                txt.T("Mission: listen to the sound effect and pick its shape. Press B to hear it again.",
                    "Misi: dengar kesan bunyi dan pilih bentuknya. Tekan B untuk dengar lagi.")
            ]
            case 13: return [
                txt.T("Each note has its own pitch. Higher notes sit higher on the lines, like in a music book.",
                    "Setiap not ada pic sendiri. Not tinggi duduk lebih tinggi pada garisan, macam buku muzik."),
                txt.T("Mission: copy Bitty's tune. LEFT/RIGHT picks a note, UP/DOWN changes it, A plays it. Then make your own!",
                    "Misi: tiru lagu Bitty. KIRI/KANAN pilih not, ATAS/BAWAH tukar not, A main lagu. Kemudian cipta lagu kamu!")
            ]
            // ----- World 4: Tilt Mountain -----
            case 14: return [
                txt.T("@6 Inside is an ACCELEROMETER. It feels which way is down, so it knows when you tilt it.",
                    "@6 Di dalamnya ada AKSELEROMETER. Ia rasa arah bawah, jadi ia tahu bila kamu condongkannya."),
                txt.T("First we teach it which way is RIGHT and which way is AWAY. Just follow the steps.\n\nMission: tilt so the ball rolls to the yellow side!",
                    "Mula-mula kita ajar arah KANAN dan arah JAUH. Ikut sahaja langkahnya.\n\nMisi: condongkan supaya bola bergolek ke sisi kuning!")
            ]
            case 15: return [
                txt.T("Builders use a bubble level to check that a shelf is flat. The bubble floats to the HIGH side.",
                    "Tukang guna aras gelembung untuk semak rak itu rata. Gelembung terapung ke sisi yang TINGGI."),
                txt.T("Mission: tilt gently to move the bubble into the yellow ring, and keep it there.",
                    "Misi: condong perlahan-lahan untuk gerakkan gelembung ke dalam bulatan kuning, dan kekalkan di situ.")
            ]
            case 16: return [
                txt.T("@6 A ball rolls DOWN hill. Tilt one side down and the ball rolls that way.",
                    "@6 Bola bergolek ke bawah bukit. Condongkan satu sisi ke bawah dan bola bergolek ke situ."),
                txt.T("Mission: roll the ball through the maze to the star. Small tilts are easier!",
                    "Misi: golekkan bola melalui laluan sesat ke bintang. Condong sedikit lebih mudah!")
            ]
            case 17: return [
                txt.T("When you shake it, the accelerometer feels big, quick pushes. Games use this for dice and magic tricks!",
                    "Bila kamu goncang, akselerometer rasa tolakan besar yang cepat. Permainan guna ini untuk dadu dan silap mata!"),
                txt.T("Mission: hold it tight with both hands and shake it as many times as I say.",
                    "Misi: pegang kuat dengan dua tangan dan goncang sebanyak yang saya sebut.")
            ]
            case 18: return [
                txt.T("Lots of games are played by tilting: steering a car, rolling a ball, moving a basket.",
                    "Banyak permainan dimainkan dengan condong: pandu kereta, golek bola, gerak bakul."),
                txt.T("Mission: tilt left and right to move the basket. Catch the falling stars!",
                    "Misi: condong ke kiri dan kanan untuk gerakkan bakul. Tangkap bintang yang jatuh!")
            ]
            // ----- World 5: Magnet Cave -----
            case 19: return [
                txt.T("@7 The Earth is a giant magnet! A compass needle always points NORTH.",
                    "@7 Bumi ialah magnet gergasi! Jarum kompas sentiasa menunjuk ke UTARA."),
                txt.T("Your ARCADE:BIT has a MAGNETOMETER: a sensor that feels magnets. It can work like a compass.",
                    "ARCADE:BIT kamu ada MAGNETOMETER: sensor yang rasa magnet. Ia boleh jadi kompas."),
                txt.T("Its speaker has a magnet too, so first we set the compass up: lay it flat and turn it slowly all the way round.",
                    "Pembesar suaranya juga ada magnet, jadi kita sediakan kompas dulu: letak rata dan pusing perlahan-lahan satu pusingan.")
            ]
            case 20: return [
                txt.T("@7 The red end of the needle points NORTH. When it points to the top of the screen, you face north!",
                    "@7 Hujung merah jarum menunjuk ke UTARA. Bila ia tunjuk ke atas skrin, kamu menghadap utara!"),
                txt.T("Mission: turn away, then turn until you face north. Keep it flat, and away from metal.",
                    "Misi: pusing ke arah lain, kemudian pusing sampai kamu menghadap utara. Pegang rata, dan jauh dari logam.")
            ]
            case 21: return [
                txt.T("@7 There are 4 main directions: North, East, South and West. Going clockwise: N, E, S, W.",
                    "@7 Ada 4 arah utama: Utara, Timur, Selatan dan Barat. Ikut arah jam: U, T, S, B."),
                txt.T("Mission: face the direction I ask for. The letters turn as you turn. Line the letter up with the yellow mark at the top.",
                    "Misi: hadap arah yang saya minta. Huruf berpusing bila kamu berpusing. Letak huruf itu di tanda kuning di atas.")
            ]
            case 22: return [
                txt.T("Magnets make an invisible MAGNETIC FIELD around them. The magnetometer can feel it.",
                    "Magnet menghasilkan MEDAN MAGNET yang tidak nampak di sekelilingnya. Magnetometer boleh merasanya."),
                txt.T("Mission: bring a magnet close until the meter is full, then take it away.\n\nNo magnet? Hold B to skip.",
                    "Misi: dekatkan magnet sampai meter penuh, kemudian jauhkan.\n\nTiada magnet? Tahan B untuk langkau.")
            ]
            // ----- World 6: Radio Island -----
            case 23: return [
                txt.T("@8 Your ARCADE:BIT has a RADIO. It sends messages through the air, with no wires!",
                    "@8 ARCADE:BIT kamu ada RADIO. Ia hantar mesej melalui udara, tanpa wayar!"),
                txt.T("Any ARCADE:BIT nearby can hear it. Play next to a friend and see their pictures too!\n\nMission: send Bitty the picture it asks for.",
                    "ARCADE:BIT lain yang dekat boleh dengar. Main di sebelah kawan dan lihat gambar mereka!\n\nMisi: hantar Bitty gambar yang diminta.")
            ]
            case 24: return [
                txt.T("Radios use GROUPS, like TV channels. You only hear messages sent on YOUR group.",
                    "Radio guna KUMPULAN, macam saluran TV. Kamu hanya dengar mesej dalam kumpulan KAMU."),
                txt.T("Mission: find Bitty's group number, tune to it with UP and DOWN, then press A to listen.",
                    "Misi: cari nombor kumpulan Bitty, tala dengan ATAS dan BAWAH, kemudian tekan A untuk dengar.")
            ]
            case 25: return [
                txt.T("Radios send NUMBERS. To send words we use a CODE: every letter becomes a number. A=1, B=2, C=3...",
                    "Radio hantar NOMBOR. Untuk hantar perkataan kita guna KOD: setiap huruf jadi nombor. A=1, B=2, C=3..."),
                txt.T("Mission: Bitty sends a secret word as numbers. Use the table to decode it!",
                    "Misi: Bitty hantar perkataan rahsia sebagai nombor. Guna jadual untuk faham kod itu!")
            ]
            case 26: return [
                txt.T("@8 A radio signal gets WEAKER the further it goes. Its strength is measured in dBm.",
                    "@8 Isyarat radio jadi LEMAH bila makin jauh. Kekuatannya diukur dalam dBm."),
                txt.T("-40 dBm is very strong (close). -90 dBm is very weak (far).\n\nMission: sail round the island. Follow the signal and dig where it is strongest!",
                    "-40 dBm sangat kuat (dekat). -90 dBm sangat lemah (jauh).\n\nMisi: belayar di sekitar pulau. Ikut isyarat dan gali di tempat paling kuat!")
            ]
            // ----- World 7: Code Lab -----
            case 27: return [
                txt.T("@9 Code is made of BLOCKS. An EVENT block waits for something to happen, then runs the blocks inside.",
                    "@9 Kod dibina daripada BLOK. Blok PERISTIWA tunggu sesuatu berlaku, kemudian jalankan blok di dalamnya."),
                txt.T("Mission: build the code. Pick a WHEN tile and a DO tile, press A to run it, then try it out!",
                    "Misi: bina kod. Pilih jubin BILA dan jubin BUAT, tekan A untuk jalankan, kemudian cuba!")
            ]
            case 28: return [
                txt.T("A computer does exactly what the code says, one step at a time, in order. This is a SEQUENCE.",
                    "Komputer buat tepat apa yang kod suruh, satu langkah demi satu, ikut urutan. Ini ialah JUJUKAN."),
                txt.T("Mission: put arrow tiles in order to walk Bitty to the star. Don't bump into rocks!",
                    "Misi: susun jubin anak panah supaya Bitty berjalan ke bintang. Jangan langgar batu!")
            ]
            case 29: return [
                txt.T("A LOOP repeats code. Instead of writing the same steps again and again, just say REPEAT!",
                    "GELUNG mengulang kod. Daripada tulis langkah yang sama berulang kali, sebut sahaja ULANG!"),
                txt.T("Mission: you only have 3 tiles. Use the REPEAT tile to walk Bitty to the star.",
                    "Misi: kamu ada 3 jubin sahaja. Guna jubin ULANG untuk bawa Bitty ke bintang.")
            ]
            case 30: return [
                txt.T("Smart gadgets use SENSORS and IF: IF it is dark, THEN turn the light on. The IF part is a CONDITION.",
                    "Alat pintar guna SENSOR dan JIKA: JIKA gelap, MAKA hidupkan lampu. Bahagian JIKA ialah SYARAT."),
                txt.T("Mission: build the code for each gadget. Pick the right IF and THEN tiles.",
                    "Misi: bina kod untuk setiap alat. Pilih jubin JIKA dan MAKA yang betul.")
            ]
            default: return [
                txt.T("You learned inputs, outputs, LEDs, sound, sensors, radio and code. Amazing!",
                    "Kamu sudah belajar input, output, LED, bunyi, sensor, radio dan kod. Hebat!"),
                txt.T("Final mission: an event puzzle, a loop puzzle and a sensor puzzle. Good luck!",
                    "Misi akhir: teka-teki peristiwa, gelung dan sensor. Semoga berjaya!")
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
                txt.T("Pressing A and B at the same time is...", "Tekan A dan B serentak ialah..."),
                "A+B", txt.T("A tap", "Tekan A"), txt.T("A hold", "Tahan A")]
            case 5: return [
                txt.T("An LED can be ON or...", "LED boleh HIDUP atau..."),
                txt.T("OFF", "MATI"), txt.T("BIG", "BESAR"), txt.T("FAST", "LAJU")]
            case 6: return [
                txt.T("The top left LED is at...", "LED kiri atas berada di..."),
                "x=0, y=0", "x=1, y=1", "x=5, y=5"]
            case 7: return [
                txt.T("A small picture made of dots is an...", "Gambar kecil daripada titik ialah..."),
                txt.T("Icon", "Ikon"), txt.T("Input", "Input"), txt.T("Button", "Butang")]
            case 8: return [
                txt.T("How many LEDs are on the 5x5 grid?", "Berapa LED pada grid 5x5?"),
                "25", "5", "10"]
            case 9: return [
                txt.T("A word is shown on the LEDs...", "Perkataan ditunjuk pada LED..."),
                txt.T("One letter at a time", "Satu huruf sekali"), txt.T("All at once", "Semua serentak"), txt.T("Never", "Tidak pernah")]
            case 10: return [
                txt.T("Fast wobbles in the air make a...", "Getaran laju dalam udara buat bunyi..."),
                txt.T("High sound", "Tinggi"), txt.T("Low sound", "Rendah"), txt.T("Colour", "Warna")]
            case 11: return [
                txt.T("In a tune, the order of the notes...", "Dalam lagu, urutan not..."),
                txt.T("Matters", "Penting"), txt.T("Doesn't matter", "Tidak penting"), txt.T("Is always random", "Sentiasa rawak")]
            case 12: return [
                txt.T("A rocket sound usually goes...", "Bunyi roket biasanya..."),
                txt.T("Up", "Naik"), txt.T("Down", "Turun"), txt.T("Sideways", "Ke tepi")]
            case 13: return [
                txt.T("Which part makes the sound?", "Bahagian mana yang buat bunyi?"),
                txt.T("The speaker", "Pembesar suara"), txt.T("The LEDs", "LED"), txt.T("Button A", "Butang A")]
            case 14: return [
                txt.T("Which sensor feels when you tilt it?", "Sensor mana rasa bila kamu condongkannya?"),
                txt.T("Accelerometer", "Akselerometer"), txt.T("Speaker", "Pembesar suara"), txt.T("LEDs", "LED")]
            case 15: return [
                txt.T("In a bubble level, the bubble goes to the...", "Dalam aras gelembung, gelembung pergi ke sisi..."),
                txt.T("High side", "Tinggi"), txt.T("Low side", "Rendah"), txt.T("Bottom", "Bawah")]
            case 16: return [
                txt.T("A ball on a tilted table rolls...", "Bola di atas meja condong bergolek..."),
                txt.T("Down hill", "Ke bawah"), txt.T("Up hill", "Ke atas"), txt.T("Nowhere", "Tidak ke mana")]
            case 17: return [
                txt.T("When you shake it, the accelerometer feels...", "Bila kamu goncang, akselerometer rasa..."),
                txt.T("Big pushes", "Tolakan besar"), txt.T("Light", "Cahaya"), txt.T("Music", "Muzik")]
            case 18: return [
                txt.T("Tilt RIGHT to move the basket...", "Condong KANAN untuk gerak bakul ke..."),
                txt.T("Right", "Kanan"), txt.T("Left", "Kiri"), txt.T("Up", "Atas")]
            case 19: return [
                txt.T("A compass needle points...", "Jarum kompas menunjuk ke..."),
                txt.T("North", "Utara"), txt.T("To the sky", "Langit"), txt.T("To the ground", "Tanah")]
            case 20: return [
                txt.T("Which sensor can work like a compass?", "Sensor mana boleh jadi kompas?"),
                "Magnetometer", txt.T("Accelerometer", "Akselerometer"), txt.T("Button", "Butang")]
            case 21: return [
                txt.T("You face north. East is on your...", "Kamu menghadap utara. Timur di sebelah..."),
                txt.T("Right", "Kanan"), txt.T("Left", "Kiri"), txt.T("Back", "Belakang")]
            case 22: return [
                txt.T("What is around every magnet?", "Apa yang ada di sekeliling magnet?"),
                txt.T("A magnetic field", "Medan magnet"), txt.T("A rainbow", "Pelangi"), txt.T("Music", "Muzik")]
            case 23: return [
                txt.T("Radio messages travel through...", "Mesej radio bergerak melalui..."),
                txt.T("The air", "Udara"), txt.T("Wires", "Wayar"), txt.T("Water pipes", "Paip air")]
            case 24: return [
                txt.T("You hear a radio message when you are on...", "Kamu dengar mesej radio bila kamu di..."),
                txt.T("The same group", "Kumpulan yang sama"), txt.T("Any group", "Mana-mana kumpulan"), txt.T("No group", "Tiada kumpulan")]
            case 25: return [
                txt.T("With A=1, B=2, C=3, the word CAB is...", "Dengan A=1, B=2, C=3, perkataan CAB ialah..."),
                "3 1 2", "1 2 3", "3 2 1"]
            case 26: return [
                txt.T("Which radio signal is the strongest?", "Isyarat radio mana paling kuat?"),
                "-40 dBm", "-70 dBm", "-95 dBm"]
            case 27: return [
                txt.T("A block that waits for something to happen is an...", "Blok yang tunggu sesuatu berlaku ialah..."),
                txt.T("Event", "Peristiwa"), txt.T("Icon", "Ikon"), txt.T("Echo", "Gema")]
            case 28: return [
                txt.T("Steps done one after another, in order, are a...", "Langkah yang dibuat satu demi satu, ikut urutan, ialah..."),
                txt.T("Sequence", "Jujukan"), txt.T("Magnet", "Magnet"), txt.T("Radio", "Radio")]
            case 29: return [
                txt.T("Code that repeats is called a...", "Kod yang berulang dipanggil..."),
                txt.T("Loop", "Gelung"), txt.T("Sensor", "Sensor"), txt.T("Group", "Kumpulan")]
            case 30: return [
                txt.T("IF it is dark THEN light on. The IF part is a...", "JIKA gelap MAKA lampu hidup. Bahagian JIKA ialah..."),
                txt.T("Condition", "Syarat"), txt.T("Tune", "Lagu"), txt.T("Button", "Butang")]
            default: return [
                txt.T("A computer program is...", "Atur cara komputer ialah..."),
                txt.T("Steps for a computer", "Arahan untuk komputer"), txt.T("A kind of battery", "Sejenis bateri"), txt.T("A game button", "Butang permainan")]
        }
    }
}
