// Santa Dash: run the rooftops, drop presents and stay ahead of the blizzard.
//
//   left / right  run          A     jump, hold to go higher
//   B             drop         down  sugar rush, when the cookie bar is full
//
// run.ts has the rules and the numbers to tune, draw.ts the pictures.

// With two players, each has LIVES lives and the controller is passed over after
// every one. The farthest single run wins.
const LIVES = 3

enum Screen { Title, Ready, Playing, Results }
let at = Screen.Title
let players = 1
let who = 0                     // whose turn: 0 or 1
let lives = [0, 0]              // lives left, counting the one being played
let best = [0, 0]               // each player's farthest run, in metres
let presents = [0, 0]           // breaks a tie
let lastEnding = ""
let shownAt = 0                 // when this screen appeared
let run = newRun()

function newRun() {
    const r = new Run()
    r.say = Draw.say
    r.puff = Draw.puff
    r.sound = playSound
    return r
}

function show(next: Screen) {
    at = next
    shownAt = game.runtime()
}
// Santa was probably mid-jump, so ignore A for a moment on a new screen.
function settled() { return game.runtime() - shownAt > 700 }

function playSound(s: Sound) {
    if (s == Sound.Jump) blip(WaveShape.Square, 260, 520, 120)
    else if (s == Sound.Drop) blip(WaveShape.Triangle, 420, 260, 100)
    else if (s == Sound.Deliver) blip(WaveShape.Square, 660, 1320, 220)
    else if (s == Sound.Miss) blip(WaveShape.Sawtooth, 180, 80, 200)
    else if (s == Sound.Eat) blip(WaveShape.Triangle, 780, 1100, 80)
    else if (s == Sound.Rush) blip(WaveShape.Square, 300, 1400, 400)
    else if (s == Sound.Sleigh) blip(WaveShape.Triangle, 1300, 2000, 350)
    else blip(WaveShape.Noise, 300, 100, 400)
}

function blip(wave: WaveShape, from: number, to: number, ms: number) {
    music.play(music.createSoundEffect(wave, from, to, 120, 0, ms,
        SoundExpressionEffect.None, InterpolationCurve.Linear), music.PlaybackMode.InBackground)
}

function startLife() {
    if (at != Screen.Title) run = newRun()
    Draw.clear()
    show(Screen.Playing)
    music.setVolume(90)
    music.play(music.stringPlayable("E E E - E E E - E G C D E - - - F F F F F E E E D D E D - G - - ", 220),
        music.PlaybackMode.LoopingInBackground)
}

function endLife() {
    music.stopAllSounds()
    playSound(Sound.Miss)
    best[who] = Math.max(best[who], run.metres())
    info.setScore(Math.max(best[0], best[1]))
    info.showScore(false)
    if (players == 1) {
        game.setGameOverMessage(false, run.ending)
        game.gameOver(false)
        return
    }
    presents[who] += run.delivered
    lastEnding = run.ending
    lives[who]--
    who = 1 - who
    if (lives[who] > 0) show(Screen.Ready)
    else {
        info.saveHighScore()
        show(Screen.Results)
    }
}

controller.A.onEvent(ControllerButtonEvent.Pressed, () => {
    if (at == Screen.Playing) run.jump()
    else if (at == Screen.Title) {
        if (players == 2) {
            lives = [LIVES, LIVES]
            show(Screen.Ready)
        } else startLife()
    } else if (!settled()) return
    else if (at == Screen.Ready) startLife()
    else game.reset()
})
controller.A.onEvent(ControllerButtonEvent.Released, () => { run.holdJump = false })
controller.B.onEvent(ControllerButtonEvent.Pressed, () => { if (at == Screen.Playing) run.drop() })
controller.down.onEvent(ControllerButtonEvent.Pressed, () => { if (at == Screen.Playing) run.startRush() })
controller.left.onEvent(ControllerButtonEvent.Pressed, () => { if (at == Screen.Title) players = 1 })
controller.right.onEvent(ControllerButtonEvent.Pressed, () => { if (at == Screen.Title) players = 2 })

let lastTime = game.runtime()
game.onUpdate(() => {
    const now = game.runtime()
    const dt = Math.min(0.05, (now - lastTime) / 1000)
    lastTime = now
    Draw.tick(dt)
    if (at != Screen.Playing) {
        run.time += dt          // keep the snow falling behind the menus
        return
    }
    run.dir = (controller.right.isPressed() ? 1 : 0) - (controller.left.isPressed() ? 1 : 0)
    // small steps, so a slow frame cannot carry Santa through a roof
    for (let i = 0; i < 3; i++) run.step(dt / 3)
    if (run.ending) endLife()
})

scene.createRenderable(10, (target, camera) => {
    const playing = at == Screen.Playing
    // behind a sign is the run that just ended, so show who ran it
    const dressed = !playing && lastEnding ? 1 - who : who
    Draw.scene(target, run, playing, dressed, lives[who])
    if (playing) return
    Draw.sign(target)
    if (at == Screen.Title) drawTitle(target)
    else if (at == Screen.Ready) drawReady(target)
    else drawResults(target)
})

// A little picture of a player on a dark tile, so the red suit shows on the sign.
function portrait(t: Image, player: number, x: number, y: number) {
    t.fillRect(x, y, 17, 18, 15)
    t.drawTransparentImage(Art.right[player][0], x + 2, y + 1)
}

const big = image.doubledFont(image.font5)

function drawTitle(t: Image) {
    Draw.centered(t, "SANTA DASH", 18, 1, big)
    Draw.centered(t, "A JUMP   B DROP", 32, 1, image.font5)
    Draw.centered(t, "DOWN SUGAR RUSH", 40, 1, image.font5)
    const record = info.highScore()
    Draw.centered(t, record ? "BEST " + record + "M" : "OUTRUN THE BLIZZARD", 48, 5, image.font5)
    // the chosen one is lit up; left and right change it
    t.fillRect(players == 1 ? 18 : 80, 57, 61, 10, 1)
    t.print("1 PLAYER", 25, 60, players == 1 ? 2 : 1, image.font5)
    t.print("2 PLAYERS", 84, 60, players == 2 ? 2 : 1, image.font5)
}

function drawReady(t: Image) {
    if (lastEnding) Draw.centered(t, "P" + (2 - who) + " " + lastEnding + " " + run.metres() + "M", 19, 5, image.font5)
    else Draw.centered(t, "FARTHEST RUN WINS", 19, 5, image.font5)
    Draw.centered(t, "PLAYER " + (who + 1), 29, 1, big)
    portrait(t, who, 18, 43)
    Draw.centered(t, lives[who] == 1 ? "LAST LIFE" : lives[who] + " LIVES LEFT", 44, 1, image.font5)
    if (settled()) Draw.centered(t, "PRESS A TO RUN", 57, 1, image.font5)
}

function drawResults(t: Image) {
    const lead = best[0] - best[1] || presents[0] - presents[1]
    Draw.centered(t, lead ? "P" + (lead > 0 ? 1 : 2) + " WINS!" : "A TIE!", 18, 1, big)
    for (let i = 0; i < 2; i++) {
        portrait(t, i, 23 + i * 62, 34)
        t.print(best[i] + "M", 44 + i * 62, 36, 1, image.font5)
        t.drawTransparentImage(Art.GIFT, 44 + i * 62, 44)
        t.print("" + presents[i], 52 + i * 62, 44, 1, image.font5)
    }
    if (settled()) Draw.centered(t, "PRESS A", 59, 1, image.font5)
}
