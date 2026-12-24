// Christmas music for four 8-bit voices: a melody, chords, a bass and drums.
// The melodies are written as text, so you can change them or add your own:
//   G4     a note and its octave. # is sharp and b is flat.
//   :2     how many ticks it lasts. Without it, one.
//   -      a rest             |  a new bar, which is only there for people
// The chords have one word for each bar, or two with a comma for half a bar each.
// They become the bass and the chords by themselves.

class Song {
    private made: music.Playable = null
    // beats in a bar, and ticks in a beat
    constructor(public tempo: number, public beats: number, public ticks: number, public drums: boolean,
        public melody: string, public chords: string) { }

    playable() {
        if (!this.made) this.made = music.createSong(Compose.song(this))
        return this.made
    }
}

namespace Songs {
    // Traditional, 1800s or older
    export const DeckTheHalls = new Song(172, 4, 2, true, `
        D5:3 C5 B4:2 A4:2 | G4:2 A4:2 B4:2 G4:2 | A4 B4 C5 A4 B4:3 A4 | G4:2 F#4:2 G4:4 |
        D5:3 C5 B4:2 A4:2 | G4:2 A4:2 B4:2 G4:2 | A4 B4 C5 A4 B4:3 A4 | G4:2 F#4:2 G4:4 |
        A4:3 B4 C5:2 A4:2 | B4:3 C5 D5:2 A4:2 | B4 C#5 D5:2 E5 F#5 G5:2 | F#5:2 E5:2 D5:4 |
        D5:3 C5 B4:2 A4:2 | G4:2 A4:2 B4:2 G4:2 | E5 E5 E5 E5 D5:3 C5 | B4:2 A4:2 G4:4`,
        "G G D,G D,G G G D,G D,G D G,D G,A A,D G G C,G D,G")

    // James Pierpont, 1857
    export const JingleBells = new Song(200, 4, 2, true, `
        D4:2 B4:2 A4:2 G4:2 | D4:6 D4 D4 | D4:2 B4:2 A4:2 G4:2 | E4:8 |
        E4:2 C5:2 B4:2 A4:2 | F#4:8 | D5:2 D5:2 C5:2 A4:2 | B4:8 |
        D4:2 B4:2 A4:2 G4:2 | D4:8 | D4:2 B4:2 A4:2 G4:2 | E4:6 E4:2 |
        E4:2 C5:2 B4:2 A4:2 | D5:2 D5:2 D5:2 D5:2 | E5:2 D5:2 C5:2 A4:2 | G4:4 D5:4 |
        B4:2 B4:2 B4:4 | B4:2 B4:2 B4:4 | B4:2 D5:2 G4:3 A4 | B4:8 |
        C5:2 C5:2 C5:3 C5 | C5:2 B4:2 B4:2 B4 B4 | B4:2 A4:2 A4:2 B4:2 | A4:4 D5:4 |
        B4:2 B4:2 B4:4 | B4:2 B4:2 B4:4 | B4:2 D5:2 G4:3 A4 | B4:8 |
        C5:2 C5:2 C5:3 C5 | C5:2 B4:2 B4:2 B4 B4 | D5:2 D5:2 C5:2 A4:2 | G4:8`,
        "G G G C C D D G G G G C C D D G G G G G C G A D G G G G C G D G")

    // Traditional
    export const WeWishYou = new Song(176, 3, 2, true, `
        G4:2 G4 A4 G4 F#4 | E4:2 E4:2 E4:2 | A4:2 A4 B4 A4 G4 | F#4:2 D4:2 D4:2 |
        B4:2 B4 C5 B4 A4 | G4:2 E4:2 D4 D4 | E4:2 A4:2 F#4:2 | G4:4 D4:2 |
        G4:2 G4:2 G4:2 | F#4:4 F#4:2 | G4:2 F#4:2 E4:2 | D4:4 A4:2 |
        B4:2 A4:2 G4:2 | D5:2 D4:2 D4 D4 | E4:2 A4:2 F#4:2 | G4:4 D4:2`,
        "G C A D B Em D G G D A D G D D G")

    // Traditional. In A Christmas Carol somebody sings it at Scrooge's door.
    export const GodRestYe = new Song(176, 4, 2, true, `
        E4:2 B4:2 B4:2 A4:2 | G4:2 F#4:2 E4:2 D4:2 | E4:2 F#4:2 G4:2 A4:2 | B4:6 E4:2 |
        E4:2 B4:2 B4:2 A4:2 | G4:2 F#4:2 E4:2 D4:2 | E4:2 F#4:2 G4:2 A4:2 | B4:6 B4:2 |
        C5:2 A4:2 B4:2 C5:2 | D5:2 E5:2 B4:2 A4:2 | G4:2 E4:2 F#4:2 G4:2 | A4:4 G4:2 A4:2 |
        B4:4 C5:2 B4:2 | B4:2 A4:2 G4:2 F#4:2 | E4:4 G4 F#4 E4:2 | A4:4 G4:2 A4:2 |
        B4:2 C5:2 D5:2 E5:2 | B4:2 A4:2 G4:2 F#4:2 | E4:6 E4:2`,
        "Em Em C,Am B Em Em C,Am B Am G Em Am G,Em Em,B Em Am G Em,B Em")

    // Benjamin Hanby, 1864
    export const UpOnTheHousetop = new Song(184, 4, 2, true, `
        D5:3 E5 D5:2 B4:2 | G4:2 B4:2 D5:4 | E5:2 E5:2 D5:2 B4:2 | A4:2 D5:2 B4:4 |
        D5:3 E5 D5:2 B4:2 | G4:2 B4:2 D5:4 | E5:2 E5:2 D5:2 B4:2 | A4:2 D5:2 G4:4 |
        C5:2 C5:2 E5:4 | D5:2 D5 D5 B4:4 | A4:2 A4:2 C5:4 | B4:2 B4 B4 D5:4`,
        "G G C,G D,G G G C,G D,G C G D G")

    // Franz Gruber, 1818
    export const SilentNight = new Song(100, 3, 2, false, `
        G4:3 A4 G4:2 | E4:6 | G4:3 A4 G4:2 | E4:6 | D5:4 D5:2 | B4:6 | C5:4 C5:2 | G4:6 |
        A4:4 A4:2 | C5:3 B4 A4:2 | G4:3 A4 G4:2 | E4:6 | A4:4 A4:2 | C5:3 B4 A4:2 | G4:3 A4 G4:2 | E4:6 |
        D5:4 D5:2 | F5:3 D5 B4:2 | C5:6 | E5:6 | C5:2 G4:2 E4:2 | G4:3 F4 D4:2 | C4:6 | -:6`,
        "C C C C G G C C F F C C F F C C G G C C C G C C")

    // The Dance of the Sugar Plum Fairy, from The Nutcracker by Tchaikovsky, 1892
    export const SugarPlum = new Song(84, 2, 4, false, `
        G5 E5 G5:2 F#5:2 D#5:2 | E5:2 D5 D5 D5:2 C#5 C#5 | C#5:2 C5 C5 C5:2 B4 E5 | C5 E5 B4:2 -:4 |
        G5 E5 G5:2 F#5:2 C6:2 | B5:2 G5 G5 G5:2 F#5 F#5 | F#5:2 E5 E5 E5:2 D#5 F#5 | D#5 F#5 E5:2 -:4`,
        "Em G Am Em Em Em B Em")

    // Carol of the Bells, by Mykola Leontovych, 1916
    export const CarolOfTheBells = new Song(190, 3, 2, true, `
        Bb4:2 A4 Bb4 G4:2 | Bb4:2 A4 Bb4 G4:2 | Bb4:2 A4 Bb4 G4:2 | Bb4:2 A4 Bb4 G4:2 |
        D5:2 C5 D5 Bb4:2 | D5:2 C5 D5 Bb4:2 | D5:2 C5 D5 Bb4:2 | D5:2 C5 D5 Bb4:2 |
        G5:2 G5 G5 F5 Eb5 | D5:2 D5 D5 C5 Bb4 | C5:2 C5 C5 D5 C5 | G4:2 G4 G4 A4 G4 |
        G5:2 G5 G5 F5 Eb5 | D5:2 D5 D5 C5 Bb4 | C5:2 C5 C5 D5 C5 | G4:2 G4 G4 A4 G4`,
        "Gm Gm Eb Eb Gm Gm Eb Eb Eb Gm Cm Gm Eb Gm Cm Gm")

    // Played once, when something is over
    export const Won = new Song(200, 4, 4, false, "G4:2 C5:2 E5:2 G5:4 E5:2 G5:4", "C")
    export const Lost = new Song(150, 4, 2, false, "E4:2 Eb4:2 D4:2 C#4:2", "Cm")
}

// Packs a song into the bytes that music.createSong wants.
namespace Compose {
    class Voice {
        bytes: number[] = []
        constructor() { }
        add(start: number, end: number, notes: number[]) {
            two(this.bytes, start)
            two(this.bytes, end)
            this.bytes.push(notes.length)
            for (const n of notes) this.bytes.push(n + 1)
        }
    }

    function two(to: number[], v: number) {
        to.push(v & 255)
        to.push(v >> 8)
    }

    const LOW = 2               // the lowest octave of every voice
    function semitone(name: string) {
        let n = [9, 11, 0, 2, 4, 5, 7][name.charCodeAt(0) - 65]
        if (name.charAt(1) == "#") n++
        else if (name.charAt(1) == "b") n--
        return n
    }

    function words(text: string) {
        return text.split("\n").join(" ").split(" ").filter(w => w.length > 0 && w != "|")
    }

    function instrument(wave: number, attack: number, decay: number, sustain: number, release: number, loud: number) {
        const b = [wave]
        for (const v of [attack, decay, sustain, release, loud]) two(b, v)
        while (b.length < 27) b.push(0)
        b.push(LOW + 1)         // MakeCode counts its notes from the B below
        return b
    }

    // from, volume, then steps of wave, frequency, volume and milliseconds
    function drum(from: number, loud: number, steps: number[][]) {
        const b = [steps.length]
        two(b, from)
        two(b, loud)
        for (const s of steps) {
            b.push(s[0])
            two(b, s[1])
            two(b, s[2])
            two(b, s[3])
        }
        return b
    }

    // The drums, in the order they are in the kit. Voice.add adds one to every note.
    const KICK = -1
    const SNARE = 0
    const BELLS = 1

    // How many ticks a melody lasts
    export function length(s: Song) {
        let n = 0
        for (const w of words(s.melody)) n += w.indexOf(":") > 0 ? parseInt(w.split(":")[1]) : 1
        return n
    }

    export function song(s: Song): Buffer {
        const tune = new Voice()
        const chord = new Voice()
        const bass = new Voice()
        const beat = new Voice()
        const bar = s.beats * s.ticks

        let at = 0
        for (const w of words(s.melody)) {
            const parts = w.split(":")
            const long = parts.length > 1 ? parseInt(parts[1]) : 1
            const name = parts[0]
            if (name != "-") {
                const octave = parseInt(name.charAt(name.length - 1))
                tune.add(at, at + long, [semitone(name) + (octave - LOW) * 12])
            }
            at += long
        }

        const bars = Math.ceil(at / bar)
        const chords = words(s.chords)
        for (let i = 0; i < bars; i++) {
            const halves = chords[i % chords.length].split(",")
            for (let k = 0; k < s.beats; k++) {
                const name = halves[halves.length > 1 && k * 2 >= s.beats ? 1 : 0]
                let root = (semitone(name) + 12) % 12
                if (root < 5) root += 12        // too low for a little speaker
                const third = name.charAt(name.length - 1) == "m" ? 3 : 4
                const from = i * bar + k * s.ticks
                // oom-pah, oom-pah, or oom-pah-pah
                const low = s.beats == 3 ? k == 0 : k % 2 == 0
                if (low) bass.add(from, from + s.ticks, [root + (k > 0 && halves.length < 2 ? 7 : 0)])
                else chord.add(from, from + Math.max(1, s.ticks >> 1), [root + 12, root + 12 + third, root + 19])
                if (!s.drums) continue
                beat.add(from, from + 1, [low ? KICK : SNARE])
                beat.add(from + (s.ticks >> 1), from + (s.ticks >> 1) + 1, [BELLS])
            }
        }

        const soft = s.drums ? 1 : 1.5
        const out = [0]
        two(out, s.tempo)
        out.push(s.beats)
        out.push(s.ticks)
        out.push(bars)
        out.push(s.drums ? 4 : 3)
        track(out, 0, false, instrument(s.drums ? 15 : 1, 4, 90, 620, 60, s.drums ? 430 : 900), tune)
        track(out, 1, false, instrument(13, 4, 60, 400, 40, 120 * soft), chord)
        track(out, 2, false, instrument(1, 4, 90, 700, 40, 620), bass)
        if (s.drums) {
            const kit = drum(140, 700, [[3, 60, 600, 40], [3, 1, 0, 60]])
                .concat(drum(180, 260, [[5, 1, 200, 25], [5, 1, 0, 70]]))
                .concat(drum(4200, 90, [[5, 1, 60, 10], [5, 1, 0, 35]]))
            track(out, 9, true, kit, beat)
        }
        const buf = control.createBuffer(out.length)
        for (let i = 0; i < out.length; i++) buf[i] = out[i]
        return buf
    }

    function track(out: number[], id: number, drums: boolean, sound: number[], v: Voice) {
        out.push(id)
        out.push(drums ? 1 : 0)
        two(out, sound.length)
        for (const b of sound) out.push(b)
        two(out, v.bytes.length)
        for (const b of v.bytes) out.push(b)
    }
}
