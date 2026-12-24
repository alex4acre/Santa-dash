// Sound effects, and changing the music when something else should be on.
namespace Sounds {
    let on: Song = null
    music.setVolume(100)

    // Keeps this song going. null is silence.
    export function background(song: Song) {
        if (song == on) return
        if (on) music.stopAllSounds()
        on = song
        if (song) music.play(song.playable(), music.PlaybackMode.LoopingInBackground)
    }

    // A short tune when a run or a level is over
    export function over(won: boolean) {
        on = null
        music.stopAllSounds()
        music.play((won ? Songs.Won : Songs.Lost).playable(), music.PlaybackMode.InBackground)
    }

    function blip(wave: WaveShape, from: number, to: number, ms: number, loud = 150) {
        music.play(music.createSoundEffect(wave, from, to, loud, 0, ms,
            SoundExpressionEffect.None, InterpolationCurve.Linear), music.PlaybackMode.InBackground)
    }

    // Quick notes, one after the other
    function notes(wave: WaveShape, tones: number[], ms: number, loud = 130) {
        control.runInParallel(() => {
            for (const f of tones) {
                blip(wave, f, f, ms + 30, loud)
                pause(ms)
            }
        })
    }

    // The same noise again
    function again(wave: WaveShape, from: number, to: number, ms: number, gap: number, times: number) {
        control.runInParallel(() => {
            for (let i = 0; i < times; i++) {
                blip(wave, from, to, ms)
                pause(gap)
            }
        })
    }

    export function click() { blip(WaveShape.Square, 660, 660, 40, 90) }

    export function play(s: Sound) {
        const square = WaveShape.Square
        const noise = WaveShape.Noise
        const triangle = WaveShape.Triangle
        const saw = WaveShape.Sawtooth
        if (s == Sound.Jump) blip(square, 260, 560, 120, 100)
        else if (s == Sound.Land) blip(noise, 500, 150, 60, 60)
        else if (s == Sound.Drop) blip(triangle, 520, 260, 110)
        else if (s == Sound.Deliver) notes(square, [784, 988, 1175, 1568], 55)
        else if (s == Sound.Miss) notes(saw, [220, 165], 90)
        else if (s == Sound.Eat) notes(square, [988, 1319], 50, 100)
        else if (s == Sound.Rush) notes(square, [523, 659, 784, 1047, 1319, 1568], 50)
        else if (s == Sound.Sleigh) notes(triangle, [2093, 1760, 2093, 1760, 2093, 2637], 80)
        else if (s == Sound.Hurt) blip(saw, 440, 80, 320)
        else if (s == Sound.Stomp) {
            blip(noise, 700, 200, 70)
            blip(square, 180, 620, 140)
        } else if (s == Sound.Woof) again(saw, 440, 125, 150, 190, 2)
        else if (s == Sound.Magic) notes(triangle, [1047, 1319, 1568, 2093, 2637, 3136], 60)
        else if (s == Sound.Wind) {
            blip(noise, 300, 1500, 800, 110)
            control.runInParallel(() => {
                pause(780)
                blip(noise, 1500, 300, 900, 110)
            })
        } else if (s == Sound.Slide) blip(noise, 2600, 900, 380, 110)
        else if (s == Sound.Throw) blip(triangle, 420, 980, 170)
        else if (s == Sound.Catch) notes(triangle, [784, 1047], 45)
        else if (s == Sound.Crack) again(noise, 3000, 800, 30, 60, 2)
        else if (s == Sound.Hey) again(saw, 190, 300, 120, 170, 2)
        else if (s == Sound.Grow) notes(square, [262, 330, 392, 523, 392, 523, 659, 784], 55)
        else if (s == Sound.Shrink) notes(square, [784, 587, 440, 294], 60)
        else if (s == Sound.Steam) {
            blip(noise, 5000, 3500, 700)
            again(triangle, 1900, 2300, 90, 100, 5)
        } else if (s == Sound.Burn) blip(noise, 3500, 400, 450)
        else again(noise, 240, 90, 130, 140, 3)     // Rumble
    }
}
