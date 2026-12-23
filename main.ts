// Santa Dash: run the rooftops, drop presents and stay ahead of the blizzard.
//
//   left / right  run          A     jump, hold to go higher
//   B             drop         down  sugar rush, when the cookie bar is full
//   up / down     fly the sleigh in the campaign, where A hops off
//   Two Santas at once need two controllers; otherwise either one will do.
//   hold down     on a secret chimney: go inside. In there, down is for
//                 tiptoeing and up climbs out of the fireplace
//
// run.ts has the rules and the numbers to tune, quest.ts the extra rules of the
// campaign, levels.ts its levels, house.ts the bonus rooms, duo.ts two Santas at once and draw.ts the pictures.

// With two players taking turns, each has LIVES lives and the controller is passed over after
// every one. The farthest single run wins.
const LIVES = 3

enum Screen { Title, Join, DuoOver, Ready, Playing, Results, Level, Cleared, Failed, Finished }
enum Mode { One, Two, Duo, Campaign }
let at = Screen.Title
let mode = Mode.One
let level = 0                   // the campaign level being played
let reached = 0                 // the farthest one unlocked, remembered between games
if (settings.exists("level")) reached = Math.min(settings.readNumber("level"), LEVELS.length - 1)
let who = 0                     // whose turn: 0 or 1
let lives = [0, 0]              // lives left, counting the one being played
let best = [0, 0]               // each player's farthest run, in metres
let presents = [0, 0]           // breaks a tie
let lastEnding = ""
let joined = [false, false]     // who pressed A to play together
let shownAt = 0                 // when this screen appeared
let run = newRun()

function newRun() {
    let r = new Run(mode == Mode.Two)
    if (mode == Mode.Campaign) r = new Quest(LEVELS[level])
    else if (mode == Mode.Duo) r = new Duo()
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
    else if (s == Sound.Hurt) blip(WaveShape.Sawtooth, 400, 90, 300)
    else if (s == Sound.Woof) {
        blip(WaveShape.Sawtooth, 420, 130, 140)
        control.runInParallel(() => {
            pause(190)
            blip(WaveShape.Sawtooth, 460, 120, 160)
        })
    } else if (s == Sound.Magic) blip(WaveShape.Sine, 900, 2400, 500)
    else if (s == Sound.Stomp) blip(WaveShape.Square, 200, 500, 120)
    else blip(WaveShape.Noise, 300, 100, 400)
}

function blip(wave: WaveShape, from: number, to: number, ms: number) {
    music.play(music.createSoundEffect(wave, from, to, 120, 0, ms,
        SoundExpressionEffect.None, InterpolationCurve.Linear), music.PlaybackMode.InBackground)
}

function startLife() {
    run = newRun()
    Draw.clear()
    show(Screen.Playing)
    music.setVolume(90)
    music.play(music.stringPlayable("E E E - E E E - E G C D E - - - F F F F F E E E D D E D - G - - ", 220),
        music.PlaybackMode.LoopingInBackground)
}

function endLevel(won: boolean) {
    playSound(won ? Sound.Rush : Sound.Miss)
    if (!won) show(Screen.Failed)
    else if (level == LEVELS.length - 1) show(Screen.Finished)
    else {
        reached = Math.max(reached, level + 1)
        settings.writeNumber("level", reached)
        show(Screen.Cleared)
    }
}

function showLevel(n: number) {
    level = n
    run = newRun()
    Draw.clear()
    show(Screen.Level)
}

function endLife() {
    music.stopAllSounds()
    if (mode == Mode.Campaign) {
        endLevel((run as Quest).won)
        return
    }
    if (mode == Mode.Duo) {
        playSound(Sound.Rush)
        show(Screen.DuoOver)
        return
    }
    playSound(Sound.Miss)
    best[who] = Math.max(best[who], run.metres())
    info.setScore(Math.max(best[0], best[1]))
    info.showScore(false)
    if (mode == Mode.One) {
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

function showJoin() {
    joined = [false, false]
    run = newRun()
    Draw.clear()
    show(Screen.Join)
}

function pressA(p: number) {
    if (at == Screen.Playing) santa(p).jump()
    else if (at == Screen.Title) {
        if (mode == Mode.Two) {
            lives = [LIVES, LIVES]
            show(Screen.Ready)
        } else if (mode == Mode.Campaign) showLevel(reached)
        else if (mode == Mode.Duo) showJoin()
        else startLife()
    } else if (at == Screen.Join) {
        if (game.runtime() - shownAt < 200) return
        joined[p] = true
        playSound(Sound.Eat)
        if (joined[0] && joined[1]) startLife()
    } else if (!settled()) return
    else if (at == Screen.Ready || at == Screen.Level) startLife()
    else if (at == Screen.Failed) showLevel(level)
    else if (at == Screen.Cleared) showLevel(level + 1)
    else if (at == Screen.DuoOver) showJoin()
    else game.reset()
}

function pressB(p: number) {
    if (at == Screen.Playing) santa(p).drop()
    else if (at == Screen.Join || at == Screen.DuoOver && settled()) show(Screen.Title)
}

// The Santa that player p (0 or 1) moves. Unless there are two, both move him.
function santa(p: number) { return run.duo ? (run as Duo).santas()[p] : run }

function listen(p: number, c: controller.Controller) {
    c.A.onEvent(ControllerButtonEvent.Pressed, () => pressA(p))
    c.A.onEvent(ControllerButtonEvent.Released, () => { santa(p).holdJump = false })
    c.B.onEvent(ControllerButtonEvent.Pressed, () => pressB(p))
    c.down.onEvent(ControllerButtonEvent.Pressed, () => { if (at == Screen.Playing) santa(p).pressDown() })
    c.left.onEvent(ControllerButtonEvent.Pressed, () => choose(-1))
    c.right.onEvent(ControllerButtonEvent.Pressed, () => choose(1))
}
listen(0, controller.player1)
listen(1, controller.player2)

// Left and right pick the kind of game, or a level that is already unlocked.
function choose(by: number) {
    if (at == Screen.Title) mode = clamp(mode + by, 0, 3)
    else if (at == Screen.Level) {
        const next = clamp(level + by, 0, reached)
        if (next != level) showLevel(next)
    }
}

function across(c: controller.Controller) { return (c.right.isPressed() ? 1 : 0) - (c.left.isPressed() ? 1 : 0) }
function along(c: controller.Controller) { return (c.down.isPressed() ? 1 : 0) - (c.up.isPressed() ? 1 : 0) }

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
    const one = controller.player1
    const two = controller.player2
    if (run.duo) {
        run.dir = across(one)
        santa(1).dir = across(two)
    } else {
        run.dir = across(one) || across(two)
        run.climb = along(one) || along(two)
    }
    // small steps, so a slow frame cannot carry Santa through a roof
    for (let i = 0; i < 3; i++) run.step(dt / 3)
    if (run.ending) endLife()
})

scene.createRenderable(10, (target, camera) => {
    const playing = at == Screen.Playing
    // behind a sign is the run that just ended, so show who ran it
    const dressed = !playing && lastEnding && mode == Mode.Two ? 1 - who : who
    Draw.scene(target, run, playing, dressed, lives[who])
    if (playing) return
    Draw.sign(target)
    if (at == Screen.Title) drawTitle(target)
    else if (at == Screen.Join) drawJoin(target)
    else if (at == Screen.DuoOver) drawDuoOver(target)
    else if (at == Screen.Ready) drawReady(target)
    else if (at == Screen.Results) drawResults(target)
    else drawCampaign(target)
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
    const about = [record ? "BEST " + record + "M" : "OUTRUN THE BLIZZARD", "TAKE TURNS", "2 SANTAS AT ONCE!", "SAVE CHRISTMAS"]
    Draw.centered(t, about[mode], 48, 5, image.font5)
    // the chosen one is lit up; left and right change it
    const names = ["1P", "2P", "DUO", "CAMPAIGN"]
    const lefts = [20, 41, 62, 90]
    for (let i = 0; i < 4; i++) {
        const picked = mode == i
        if (picked) t.fillRect(lefts[i] - 4, 57, names[i].length * image.font5.charWidth + 7, 10, 1)
        t.print(names[i], lefts[i], 60, picked ? 2 : 1, image.font5)
    }
}

const TIPS = ["DROP AS YOU JUMP OVER", "STOMP ON THE GRUMPS", "FLY WITH UP AND DOWN", "TAP A IN THE LIGHTS", "HE HAS A HARD HEAD"]

function drawCampaign(t: Image) {
    const q = run as Quest
    if (at == Screen.Level) {
        Draw.centered(t, "LEVEL " + (level + 1), 18, 1, big)
        Draw.centered(t, LEVELS[level].name, 32, 5, image.font5)
        Draw.centered(t, "DELIVER " + q.need() + " OF " + q.chimneyCount, 41, 1, image.font5)
        Draw.centered(t, TIPS[level % TIPS.length], 50, 1, image.font5)
        if (reached > 0) {
            if (level > 0) t.print("<", 20, 20, 5, image.font8)
            if (level < reached) t.print(">", 134, 20, 5, image.font8)
        }
    } else if (at == Screen.Cleared) {
        Draw.centered(t, "HO HO HO!", 18, 1, big)
        Draw.centered(t, "LEVEL " + (level + 1) + " CLEAR", 34, 5, image.font5)
        Draw.centered(t, q.delivered + " PRESENTS DELIVERED", 44, 1, image.font5)
    } else if (at == Screen.Failed) {
        Draw.centered(t, "OH NO!", 18, 1, big)
        Draw.centered(t, "OUT OF MILK", 34, 5, image.font5)
        Draw.centered(t, "TRY LEVEL " + (level + 1) + " AGAIN", 44, 1, image.font5)
    } else {
        Draw.centered(t, "YOU DID IT!", 18, 1, big)
        Draw.centered(t, "THE GRUMPS ARE GONE", 34, 5, image.font5)
        Draw.centered(t, "CHRISTMAS IS SAVED", 44, 1, image.font5)
    }
    if (settled()) Draw.centered(t, "PRESS A", 60, 1, image.font5)
}

function drawReady(t: Image) {
    if (lastEnding) Draw.centered(t, "P" + (2 - who) + " " + lastEnding + " " + run.metres() + "M", 19, 5, image.font5)
    else Draw.centered(t, "FARTHEST RUN WINS", 19, 5, image.font5)
    Draw.centered(t, "PLAYER " + (who + 1), 29, 1, big)
    portrait(t, who, 18, 43)
    Draw.centered(t, lives[who] == 1 ? "LAST LIFE" : lives[who] + " LIVES LEFT", 44, 1, image.font5)
    if (settled()) Draw.centered(t, "PRESS A TO RUN", 57, 1, image.font5)
}

function drawJoin(t: Image) {
    Draw.centered(t, "PRESS A!", 18, 1, big)
    for (let i = 0; i < 2; i++) {
        const x = 24 + i * 64
        portrait(t, i, x, 33)
        t.print("P" + (i + 1), x + 21, 35, 1, image.font5)
        t.print(joined[i] ? "READY" : "...", x + 21, 43, joined[i] ? 5 : 1, image.font5)
    }
    Draw.centered(t, "LAST SANTA WINS", 59, 5, image.font5)
}

function drawDuoOver(t: Image) {
    const d = run as Duo
    const w = d.winner()
    Draw.centered(t, w ? "P" + w + " WINS!" : "A TIE!", 18, 1, big)
    for (let i = 0; i < 2; i++) {
        const x = 32 + i * 62
        portrait(t, i, x, 33)
        t.drawTransparentImage(Art.GIFT, x + 21, 38)
        t.print("" + d.santas()[i].delivered, x + 29, 38, 1, image.font5)
    }
    Draw.centered(t, settled() ? "A AGAIN   B MENU" : d.metres() + "M", 59, 1, image.font5)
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
