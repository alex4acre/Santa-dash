// Draws a Run on the 160x120 screen.
namespace Draw {
    const flakes: number[][] = []
    for (let i = 0; i < 26; i++) flakes.push([Math.random() * 160, Math.random() * 120, between(0.6, 1.4)])

    class Speck {
        life = between(0.2, 0.5)
        vx = between(-30, 30)
        vy = between(-40, 5)
        constructor(public x: number, public y: number, public color: number) { }
    }
    let specks: Speck[] = []
    let message = ""
    let messageTime = 0

    export function puff(x: number, y: number, color: number) { specks.push(new Speck(x, y, color)) }
    export function clear() { specks = []; messageTime = 0 }
    export function say(text: string) { message = text; messageTime = 1.8 }

    // The same "random" number between 0 and 1 for the same n.
    function hash(n: number) {
        const v = Math.sin(n * 127.1) * 437.58
        return v - Math.floor(v)
    }

    export function tick(dt: number) {
        messageTime -= dt
        for (const p of specks) {
            p.life -= dt
            p.vy += 125 * dt
            p.x += p.vx * dt
            p.y += p.vy * dt
        }
        specks = specks.filter(p => p.life > 0)
    }

    export function centered(t: Image, text: string, y: number, color: number, font: image.Font) {
        const x = 80 - (text.length * font.charWidth >> 1)
        t.print(text, x + 1, y + 1, 15, font)
        t.print(text, x, y, color, font)
    }

    // The red sign with a snowy top that every menu is written on.
    export function sign(t: Image) {
        t.fillRect(14, 12, 132, 58, 2)
        t.fillRect(14, 12, 132, 3, 1)
    }

    const sky = image.create(160, 120)
    function paintSky() {
        sky.fill(15)
        // bands of dusk, with dotted edges so they blend
        sky.fillRect(0, 52, 160, 68, 8)
        sky.fillRect(0, 84, 160, 36, 3)
        for (let x = 0; x < 160; x++) {
            for (let k = 0; k < 3; k++) {
                if ((x + k) % 2 == 0) {
                    sky.setPixel(x, 49 + k, 8)
                    sky.setPixel(x, 81 + k, 3)
                }
            }
        }
        for (let i = 0; i < 24; i++) sky.setPixel(hash(i) * 160, hash(i + 99) * 48, 1)
        sky.fillCircle(118, 32, 12, 5)
        sky.fillCircle(118, 32, 11, 1)
        sky.fillCircle(114, 29, 2, 5)
        sky.fillCircle(122, 36, 3, 5)
    }
    paintSky()

    // One row of little houses that slides slower than the roofs do.
    function houses(t: Image, cam: number, slow: number, wide: number, base: number, color: number, lit: boolean) {
        const shift = cam * slow
        const from = Math.floor(shift / wide)
        for (let i = from; i * wide - shift < 160; i++) {
            const x = Math.round(i * wide - shift)
            const top = Math.round(base - hash(i + slow * 50) * 16)
            const half = (wide >> 1) - 2
            for (let k = 0; k <= half; k++) {
                const y = top + (k * 3 >> 2)
                t.fillRect(x + half - k, y, 1, 120 - y, color)
                t.fillRect(x + half + k, y, 1, 120 - y, color)
                t.setPixel(x + half - k, y, 1)
                t.setPixel(x + half + k, y, 1)
            }
            if (lit) for (let k = 0; k < 2; k++)
                if (hash(i * 5 + k) > 0.4) t.fillRect(x + 8 + k * 14, top + 18, 4, 5, 5)
        }
    }

    function house(t: Image, run: Run, r: Roof, cam: number) {
        const shake = r.timer > 0 && r.timer < 1 ? Math.floor(run.time * 30) % 2 : 0
        const x = Math.round(r.x - cam) + shake
        const w = Math.round(r.w)
        if (x > 164 || x + w < -4) return
        const low = Math.round(Math.max(r.y0, r.y1) + r.sink)

        // walls, and windows below the lowest corner of the roof
        for (let i = 3; i < w - 3; i++) {
            if (x + i < 0 || x + i > 159) continue
            const y = Math.round(r.top(r.x + i))
            t.fillRect(x + i, y + 8, 1, 120 - y, r.color)
        }
        for (let i = 0; i * 23 < w - 24; i++) {
            const wx = x + 12 + i * 23
            const lit = hash(i + r.w) > 0.3
            for (let y = low + 15; y < 120; y += 22) {
                t.fillRect(wx - 1, y - 1, 10, 13, 1)
                t.fillRect(wx, y, 8, 11, lit ? 5 : 15)
                t.fillRect(wx + 4, y, 1, 11, 1)
                t.fillRect(wx, y + 5, 8, 1, 1)
            }
        }

        for (const c of r.chimneys) chimney(t, run, r, c, cam - shake)

        // shingles, lights and snow, one column at a time so slopes just work
        const ice = r.snow == Snow.Ice
        const deep = r.snow == Snow.Loose ? 5 : 3
        for (let i = -2; i < w + 2; i++) {
            const sx = x + i
            if (sx < 0 || sx > 159) continue
            const y = Math.round(r.top(r.x + i))
            t.fillRect(sx, y, 1, 10, 12)
            if (i % 6 == 0) t.setPixel(sx, y + 11, [2, 1, 7][(i / 6 | 0) % 3 | 0])
            if (ice) {
                t.fillRect(sx, y, 1, 3, 9)
                t.setPixel(sx, y, 1)
                const n = (i + 2) % 5
                if (n == 0) t.fillRect(sx, y + 3, 1, 3 + (i % 3), 9)
                if (i % 24 < 2) t.setPixel(sx, y + 2 - i % 24, 1)
            } else {
                t.fillRect(sx, y, 1, deep + ((i + 2) % 6 < 3 ? 1 : 0), 1)
                // cracks warn that this snow will go
                if (deep == 5 && (i + 2) % 14 < 4) t.setPixel(sx, y + 1 + (i + 2) % 14, 8)
            }
        }
        for (const d of r.drifts) {
            const half = DRIFT_WIDTH >> 1
            for (let k = -half; k <= half; k++) {
                const h = Math.round(7 * Math.sqrt(1 - k * k / (half * half + 1)))
                const y = Math.round(r.top(d + k))
                t.fillRect(Math.round(d + k - cam) + shake, y - h, 1, h + 1, 1)
                if (k > 5) t.fillRect(Math.round(d + k - cam) + shake, y - h + 2, 1, Math.max(0, h - 2), 9)
            }
        }
    }

    function chimney(t: Image, run: Run, r: Roof, c: Chimney, cam: number) {
        const x = Math.round(c.x - cam)
        const y = Math.round(c.y + r.sink)
        const foot = Math.round(r.top(c.x)) + 3
        t.fillRect(x - 5, y, 11, foot - y, 14)
        t.fillRect(x + 3, y, 3, foot - y, 4)
        for (let k = y + 4; k < foot; k += 3) t.fillRect(x - 4 + (k % 2) * 3, k, 3, 1, 13)
        t.drawTransparentImage(Art.CHIMNEY_TOP, x - 6, y - 1)
        if (c.delivered) t.fillRect(x - 6, y + 1, 13, 1, 7)
        if (!c.fiery) return
        // embers glow between flares, so you can tell it apart
        t.fillRect(x - 2, y, 5, 1, run.time % 0.4 < 0.2 ? 14 : 5)
        if (!run.burning(c)) return
        for (let k = -4; k <= 4; k++) {
            const h = 11 - Math.abs(k) * 2 + Math.round(Math.sin(run.time * 22 + k * 2) * 2)
            t.fillRect(x + k, y - h, 1, h, 2)
            t.fillRect(x + k, y - (h * 2 / 3 | 0), 1, h * 2 / 3 | 0, 14)
            if (Math.abs(k) < 3) t.fillRect(x + k, y - (h >> 1), 1, h >> 1, 5)
        }
        for (let k = 0; k < 2; k++) {
            const u = (run.time * 1.3 + k / 2) % 1
            t.fillCircle(x + Math.sin(u * 7 + k) * 2, y - 13 - u * 9, 1 + u * 2, 11)
        }
    }

    // way is 1 for down and -1 for up
    export function arrow(t: Image, x: number, y: number, way: number) {
        for (let i = 0; i < 4; i++) t.fillRect(x - 3 + i, way > 0 ? y + i : y - i, 7 - i * 2, 1, 5)
    }

    function santa(t: Image, run: Run, cam: number, who: number) {
        const x = Math.round(run.x - cam) - 8
        const y = Math.round(run.y) - 15
        let frame = 0
        if (run.riding()) frame = 0
        else if (run.sliding && run.on) frame = 3
        else if (!run.on) frame = 1
        else if (Math.abs(run.vx) > 6) frame = Math.floor(run.stride / 6) % 2 + 1
        let art = run.face > 0 ? Art.right : Art.left
        if (run.bareHead) art = run.face > 0 ? Art.bareRight : Art.bareLeft
        if (run.rush > 0 && !run.house) for (let i = 1; i < 4; i++)
            t.fillRect(x + 8 - run.face * (6 + i * 6), y + 1 + i * 3, 5, 1, i % 2 ? 5 : 1)
        // he flickers between small and big while he grows
        const giant = run.giant() && !run.riding() && (run.grow <= 0 || Math.floor(run.grow * 14) % 2 == 0)
        if (giant) {
            t.drawTransparentImage(art[who][frame].doubled(), x - 8, y - 16)
            if (run.gliding()) t.drawTransparentImage(Art.UMBRELLA.doubled(), x - 7, y - 32)
            else if (run.hat) t.drawTransparentImage((who ? Art.HAT_GREEN : Art.HAT).doubled(), x - 7, y - 30)
            // his own bar: one block of chocolate for each hit he can take
            for (let i = 0; i < GIANT_HITS; i++) {
                t.fillRect(x - 2 + i * 7, y - (run.gliding() ? 39 : 24), 6, 5, 1)
                t.fillRect(x - 1 + i * 7, y - (run.gliding() ? 38 : 23), 4, 3, i < run.might ? 14 : 15)
            }
            return
        }
        t.drawTransparentImage(art[who][frame], x, y)
        if (run.riding() || run.house) return
        if (run.gliding()) t.drawTransparentImage(Art.UMBRELLA, x + 1, y - 8)
        else if (run.hat) t.drawTransparentImage(who ? Art.HAT_GREEN : Art.HAT, x + 1, y - 7)
        else if (run.umbrella > 4 || run.umbrella > 0 && Math.floor(run.time * 8) % 2) {
            // folded up on his back. It blinks when it is nearly worn out.
            t.drawLine(x + 8 - run.face * 7, y + 12, x + 8 - run.face * 10, y - 1, 2)
            t.drawLine(x + 8 - run.face * 8, y + 12, x + 8 - run.face * 11, y - 1, 1)
        }
    }

    // Streaks as tall as the screen, with a curly front edge
    function wind(t: Image, run: Run, cam: number) {
        for (const g of run.gusts) {
            const front = g.x - cam
            for (let i = 0; i < 48; i++) {
                const long = 12 + hash(i) * 22
                const x = front - g.dir * (GUST_LENGTH - (hash(i + 30) * GUST_LENGTH + run.time * 90) % GUST_LENGTH)
                const y = 13 + i * 2.2 + Math.round(Math.sin(run.time * 5 + i) * 1.5)
                t.drawLine(x, y, x - g.dir * long, y, i % 3 ? 9 : 1)
            }
            for (let y = 18; y < 120; y += 13) {
                const x = front + Math.sin(run.time * 8 + y) * 3
                t.drawLine(x - g.dir * 12, y, x, y, 1)
                t.drawLine(x, y, x + g.dir * 3, y - 2, 1)
                t.drawLine(x + g.dir * 3, y - 2, x, y - 5, 1)
                t.drawLine(x, y - 5, x - g.dir * 3, y - 3, 1)
            }
            // arrows at the edge of the screen while it is still on its way
            const coming = g.dir > 0 ? front < 0 : front > 160
            if (coming && Math.floor(run.time * 8) % 2) for (let y = 30; y < 100; y += 24) for (let k = 0; k < 5; k++)
                t.fillRect(g.dir > 0 ? 3 + k : 156 - k, y + k, 2, 9 - k * 2, 5)
        }
    }

    // Drawn after Santa, so he sits inside it.
    function sleigh(t: Image, run: Run, cam: number) {
        const s = run.sleigh
        if (!s) return
        const x = Math.round(s.x - cam)
        const y = Math.round(s.y)
        const fast = s.flight != Flight.Waiting
        const f = run.riding() ? s.pilot.face : 1
        t.drawLine(x + f * 11, y - 2, x + f * 44, y - 3, 5)
        for (let i = 0; i < 2; i++) {
            const bob = Math.round(Math.sin(run.time * (fast ? 9 : 3) + i * 1.5))
            const frame = Math.floor(run.time * (fast ? 7 : 2) + i) % 2
            const far = 15 + i * 17
            t.drawTransparentImage(f > 0 ? Art.REINDEER[frame] : Art.REINDEER_LEFT[frame], f > 0 ? x + far : x - far - 14, y - 8 + bob)
            // the one in front lights the way
            if (i == 1) t.fillRect(f > 0 ? x + far + 13 : x - far - 15, y - 4 + bob, 2, 2, 2)
        }
        t.drawTransparentImage(f > 0 ? Art.SLEIGH : Art.SLEIGH_LEFT, x - 12, y - 5)
        if (run.quest && run.riding() && (run as Quest).mate) {
            // a sign over the one who drives
            const two = (s.pilot as Quest).second
            const px = Math.round(s.pilot.x - cam)
            t.fillRect(px - 7, y - 28, 15, 9, two ? 7 : 2)
            t.print(two ? "P2" : "P1", px - 5, y - 26, 1, image.font5)
            arrow(t, px, y - 19, 1)
        }
        if (fast) for (let i = 0; i < 5; i++) {
            const u = (run.time * 2 + i / 5) % 1
            t.setPixel(x - f * (13 + u * 26), y + Math.sin(i * 5 + run.time * 4) * 5, i % 2 ? 5 : 1)
        }
    }

    function storm(t: Image, run: Run, cam: number) {
        const x = Math.round(run.storm - cam)
        // loose flurries ahead of the solid wall
        for (let i = 0; i < 22; i++)
            t.setPixel(x + 4 + (hash(i) * 22 + run.time * 40) % 24, (hash(i + 40) * 120 + run.time * 30) % 120, 1)
        for (let layer = 0; layer < 2; layer++) for (let i = 0; i < 12; i++) {
            const px = x - 5 - layer * 5 + Math.sin(run.time * 3 + i * 1.7 + layer) * 3
            t.fillCircle(px, i * 11, 7 + hash(i + layer * 9) * 4, layer ? 1 : 9)
        }
        t.fillRect(0, 0, Math.max(0, x - 9), 120, 1)
    }

    // who is 0 or 1. lives is 0 in a one-player game.
    export function scene(t: Image, run: Run, playing: boolean, who: number, lives: number) {
        const cam = Math.round(run.camera())
        if (run.house) {
            Parlor.draw(t, run.house, cam)
            const crew = run.crew()
            for (let i = crew.length - 1; i >= 0; i--) santa(t, crew[i], cam, crew.length > 1 ? i : who)
            Parlor.drawFront(t, run.house, cam)
        } else outside(t, run, cam, who)
        for (const p of specks) t.fillRect(p.x - cam, p.y, 2, 2, p.color)
        if (!run.house) weather(t, run, cam)
        if (run.wipe > 0) {
            const h = Math.round(62 * run.wipe / WIPE)
            t.fillRect(0, 0, 160, h, 15)
            t.fillRect(0, 120 - h, 160, h, 15)
        }
        if (!playing) return
        if (run.duo) duoHud(t, run as Duo)
        else if (run.quest) questHud(t, run as Quest)
        else hud(t, run, who, lives)
        const crew = run.crew()
        if (crew.length > 1) for (let i = 0; i < 2; i++) powers(t, crew[i], i ? 108 : 28, i ? 7 : 2)
        else powers(t, run, 70, 15)
        if (messageTime > 0) {
            const w = message.length * image.font5.charWidth + 6
            t.fillRect(80 - (w >> 1), 107, w, 10, 15)
            centered(t, message, 109, 1, image.font5)
        }
    }

    // What he found under the trees. In co-op the line below is the color of his hat.
    function powers(t: Image, run: Run, x: number, line: number) {
        if (run.bell) {
            t.fillRect(x, 13, 11, 11, 15)
            t.fillRect(x, 24, 11, 1, line)
            t.drawTransparentImage(Art.BELL, x + 2, 15)
            x += 13
        }
        // the boots blink when they are nearly worn out
        if (run.boots > 0) {
            t.fillRect(x, 13, 11, 11, 15)
            t.fillRect(x, 24, 11, 1, line)
            if (run.boots > 4 || Math.floor(run.time * 6) % 2) t.drawTransparentImage(Art.BOOTS, x + 2, 15)
        }
    }

    // His ladder leans on the front of the house, and shakes as he climbs.
    function homeowner(t: Image, o: Homeowner, cam: number) {
        const x = Math.round(o.x - cam)
        if (x < -12 || x > 172) return
        const top = Math.round(o.home.top(o.x)) - 5
        const shake = o.angry && o.out < 1 ? Math.floor(o.out * 24) % 2 : 0
        t.fillRect(x - 5 + shake, top, 2, 125 - top, 13)
        t.fillRect(x + 4 + shake, top, 2, 125 - top, 13)
        for (let y = top + 3; y < 120; y += 5) t.fillRect(x - 3 + shake, y, 7, 1, 14)
        if (o.out <= 0) return
        const throwing = o.angry && o.out >= 1 && o.clock < 0.4 ? 1 : 0
        t.drawTransparentImage((o.face < 0 ? Art.OWNER : Art.OWNER_RIGHT)[throwing], x - 5, Math.round(o.feet()) - OWNER_TALL)
    }

    function outside(t: Image, run: Run, cam: number, who: number) {
        t.drawImage(sky, 0, 0)
        houses(t, cam, 0.14, 30, 84, 10, false)
        houses(t, cam, 0.32, 42, 97, 11, true)
        for (const r of run.roofs) house(t, run, r, cam)
        for (const c of run.treats) {
            const p = c.food == Food.Milk ? Art.MILK : c.food == Food.Carrot ? Art.CARROT : c.food == Food.Umbrella ? Art.UMBRELLA : c.food == Food.Chocolate ? Art.CHOCOLATE : Art.COOKIE
            t.drawTransparentImage(p, Math.round(c.x - cam) - (p.width >> 1), Math.round(c.y + Math.sin(run.time * 4 + c.x)) - 3)
        }
        for (const o of run.owners) homeowner(t, o, cam)
        for (const j of run.junk) {
            const p = Art.JUNK[j.kind]
            t.drawTransparentImage(Math.floor(j.age * 9) % 2 ? p : Art.mirror(p), Math.round(j.x - cam) - (p.width >> 1), Math.round(j.y) - (p.height >> 1))
        }
        const duo = run.duo ? run as Duo : null
        if (duo) for (const g of duo.second.gifts) t.drawTransparentImage(Art.GIFT, Math.round(g.x - cam) - 2, Math.round(g.y) - 4)
        for (const g of run.gifts) t.drawTransparentImage(Art.GIFT, Math.round(g.x - cam) - 2, Math.round(g.y) - 4)
        const quest = run.quest ? run as Quest : null
        if (quest) troubles(t, quest, cam)
        // he blinks while nothing can hurt him
        if (duo) racers(t, duo, cam)
        else if (quest) {
            const all = quest.santas()
            for (let i = all.length - 1; i >= 0; i--) {
                for (const g of all[i].gifts) t.drawTransparentImage(Art.GIFT, Math.round(g.x - cam) - 2, Math.round(g.y) - 4)
                if (all[i].safe <= 0 || Math.floor(run.time * 12) % 2) santa(t, all[i], cam, i)
                daze(t, all[i], cam)
            }
        } else if (run.safe <= 0 || Math.floor(run.time * 12) % 2) santa(t, run, cam, who)
        sleigh(t, run, cam)
    }

    function weather(t: Image, run: Run, cam: number) {
        wind(t, run, cam)
        if (!run.quest) storm(t, run, cam)
        for (const f of flakes) {
            const x = (f[0] - cam * 0.5 * f[2] - run.time * 15 * f[2]) % 160
            t.setPixel(x < 0 ? x + 160 : x, (f[1] + run.time * 18 * f[2]) % 120, 1)
        }
    }

    function robot(t: Image, q: Quest, g: Foe, x: number, y: number) {
        const hot = g.mood == Mood.Ready || g.mood == Mood.Charge
        const shake = g.mood == Mood.Ready ? Math.floor(q.time * 20) % 2 * 2 - 1 : 0
        const side = g.face > 0 ? 0 : 2
        // his head goes all the way around when he is hot
        const turn = hot ? Math.floor(q.time * 11) % 4 : side
        const left = x - 16 + shake
        t.drawTransparentImage(g.face > 0 ? Art.ROBOT_BODY : Art.mirror(Art.ROBOT_BODY), left, y - 31)
        t.drawTransparentImage(Art.ROBOT_HEADS[turn], left, y - 31 + (hot ? Math.floor(q.time * 16) % 2 : 0))
        if (hot || g.mood == Mood.Tired) for (let i = 0; i < 8; i++) {
            // steam out of both ears
            const u = (q.time * (hot ? 2.2 : 1) + i / 8) % 1
            const way = i % 2 ? 1 : -1
            t.fillCircle(x + way * (11 + u * 14), y - 23 - u * u * 14, 1 + u * 3, i % 4 < 2 ? 1 : 9)
        }
        else if (g.throwing < 0.45) t.drawTransparentImage(Art.JUNK[COAL], x + g.face * 14 - 3, y - 30)
    }

    function foe(t: Image, q: Quest, g: Foe, cam: number) {
        const p = g.kind == Kind.RobotSanta ? Art.ROBOT_BODY : (g.face < 0 ? Art.foesLeft : Art.foesRight)[g.kind]
        let x = Math.round(g.x - cam)
        const y = Math.round(g.y)
        if (g.big && g.health < HEALTH[g.kind]) {
            t.fillRect(x - 13, y - p.height - 6, 26, 3, 15)
            t.fillRect(x - 12, y - p.height - 5, Math.ceil(24 * g.health / HEALTH[g.kind]), 1, 2)
        }
        if (g.hurt > 0 && Math.floor(q.time * 14) % 2) return
        if (g.kind == Kind.RobotSanta) {
            robot(t, q, g, x, y)
            return
        }
        // the Rat King shakes just before he charges
        if (g.mood == Mood.Ready) x += Math.floor(q.time * 20) % 2 * 2 - 1
        t.drawTransparentImage(p, x - (p.width >> 1), y - p.height)
        if (g.kind == Kind.Miser || g.kind == Kind.Scrooge) {
            // he lifts a money bag before he throws, and counts coins when he rests
            if (g.mood == Mood.Tired) for (let i = 0; i < 3; i++) {
                const u = (q.time * 1.5 + i / 3) % 1
                t.fillRect(x + g.face * 9 - 1, y - 8 - u * 9, 3, 2, 5)
            } else if (!g.fleeing && g.throwing < 0.45) t.drawTransparentImage(Art.JUNK[BAG], x + g.face * 6 - 3, y - 25)
            return
        }
        if (g.mood == Mood.Tired) for (let i = 0; i < 3; i++) {
            const a = q.time * 7 + i * 2.1
            t.fillRect(x + g.face * 5 + Math.cos(a) * 11, y - p.height + Math.sin(a) * 3, 2, 2, 5)
        }
        if (g.kind == Kind.Rat || g.kind == Kind.RatKing || g.throwing >= 0.4) return
        // he lifts a cane just before he throws it, and a nutcracker opens his mouth
        if (g.kind == Kind.GiantNutcracker) t.fillRect(x + (g.face < 0 ? -4 : -1), y - 15, 6, 4, 15)
        else if (g.kind == Kind.Nutcracker) t.fillRect(x + (g.face < 0 ? -2 : -1), y - 10, 4, 3, 15)
        else t.drawTransparentImage(Art.CANE, x + g.face * 6 - 2, y - g.height() - 5)
    }

    // Everything that is only in the campaign
    function troubles(t: Image, q: Quest, cam: number) {
        const gx = Math.round(q.goal - cam)
        const gy = Math.round(q.roofs[q.roofs.length - 1].top(q.goal))
        const open = q.delivered >= q.need() && !q.boss()
        t.fillRect(gx, gy - 28, 2, 28, 1)
        for (let i = 0; i < 14; i++)
            t.fillRect(gx + 2 + i, gy - 28 + Math.round(Math.sin(q.time * 5 + i / 3)), 1, 9, open ? 7 : 10)

        for (const l of q.tangles) {
            const x = Math.round(l.x - cam)
            const y = Math.round(l.y)
            t.fillRect(x - 10, y - 8, 1, 8, 14)
            t.fillRect(x + 10, y - 8, 1, 8, 14)
            for (let i = -9; i < 10; i++) {
                const h = 3 + Math.round(i * i / 20 + Math.sin(i * 2))
                t.setPixel(x + i, y - h, 6)
                if (i % 3 == 0) t.fillRect(x + i, y - h, 2, 2, [2, 5, 7, 9][(i + 9) / 3 % 4])
            }
        }
        for (const g of q.foes) foe(t, q, g, cam)
        for (const c of q.canes) {
            const spin = Math.floor(c.age * 12) % 2
            const p = c.roof ? Art.NUT : spin ? Art.CANE : Art.mirror(Art.CANE)
            t.drawTransparentImage(p, Math.round(c.x - cam) - 2, Math.round(c.y) - 3)
        }
        const all = q.santas()
        for (let i = 0; i < all.length; i++) {
            const h = all[i].thrown
            if (!h) continue
            const p = i ? Art.THROWN_GREEN : Art.THROWN
            t.drawTransparentImage(Math.floor(h.age * 16) % 2 ? p : Art.mirror(p), Math.round(h.x - cam) - 4, Math.round(h.y) - 2)
        }
        for (const g of q.geese) {
            const frame = Math.floor(g.age * 7) % 2
            t.drawTransparentImage(g.vx < 0 ? Art.GOOSE[frame] : Art.GOOSE_RIGHT[frame], Math.round(g.x - cam) - 6, Math.round(g.y) - 3)
        }
    }

    // Stars around his head
    function daze(t: Image, q: Quest, cam: number) {
        if (q.dazed <= 0) return
        for (let i = 0; i < 3; i++) {
            const a = q.time * 9 + i * 2.1
            t.fillRect(q.x - cam + Math.cos(a) * 8, q.y - 17 + Math.sin(a) * 2, 2, 2, 5)
        }
    }

    function racers(t: Image, d: Duo, cam: number) {
        const both = d.santas()
        for (let i = 1; i >= 0; i--) {
            const s = both[i]
            if (s.away > 0) continue
            const x = Math.round(s.x - cam)
            const y = Math.round(s.y)
            if (s.floating) {
                // a big balloon brings him back
                t.drawLine(x, y - 15, x, y - 20, 1)
                t.fillCircle(x, y - 26, 6, i ? 7 : 2)
                t.fillRect(x - 3, y - 29, 2, 2, 1)
            }
            if (s.safe <= 0 || Math.floor(d.time * 12) % 2) santa(t, s, cam, i)
        }
    }

    function duoHud(t: Image, d: Duo) {
        t.fillRect(0, 0, 160, 11, 15)
        centered(t, d.metres() + "M", 3, 1, image.font5)
        const both = d.santas()
        for (let i = 0; i < 2; i++) {
            const s = both[i]
            const x = i ? 97 : 2
            const color = i ? 7 : 2
            for (let k = 0; k < DUO_LIVES; k++) t.fillRect(x + k * 6, 3, 5, 5, k < s.lives ? color : 12)
            t.drawTransparentImage(Art.GIFT, x + 21, 3)
            t.print("" + s.delivered, x + 28, 3, 1, image.font5)
            // cookies, right below
            const rushing = s.rush > 0
            const part = rushing ? s.rush / RUSH_TIME : s.cookies / FULL
            const flash = part >= 1 && Math.floor(d.time * 6) % 2
            t.fillRect(x, 9, 42, 1, 12)
            t.fillRect(x, 9, Math.round(42 * Math.min(1, part)), 1, flash ? 1 : 13)
        }
    }

    function glass(t: Image, x: number, full: boolean) {
        t.fillRect(x, 2, 6, 7, full ? 9 : 8)
        t.fillRect(x + 1, full ? 3 : 2, 4, full ? 5 : 6, full ? 1 : 15)
    }

    function questHud(t: Image, q: Quest) {
        t.fillRect(0, 0, 160, 11, 15)
        // a row of glasses, or one and a number when there are too many
        if (q.maxMilk > 4) {
            glass(t, 3, true)
            t.print("" + q.milk, 12, 2, 1, image.font8)
        } else for (let i = 0; i < q.maxMilk; i++) glass(t, 3 + i * 8, i < q.milk)
        const done = q.delivered >= q.need()
        t.drawTransparentImage(Art.GIFT, 44, 3)
        t.print(q.delivered + "/" + q.need(), 52, 2, done ? 7 : 1, image.font8)
        if (q.riding()) {
            t.drawTransparentImage(Art.CARROT, 98, 2)
            t.drawRect(108, 2, 49, 7, 1)
            const low = q.fuel < 3 && Math.floor(q.time * 6) % 2
            t.fillRect(109, 3, Math.max(0, Math.round(47 * q.fuel / FUEL)), 5, low ? 2 : 14)
        } else cookieBar(t, q)
    }

    function hud(t: Image, run: Run, who: number, lives: number) {
        t.fillRect(0, 0, 160, 11, 15)
        t.print((lives ? "P" + (who + 1) + " " : "") + run.metres() + "M", 3, 2, 1, image.font8)
        for (let i = 0; i < lives; i++) t.fillRect(152 - i * 6, 13, 4, 4, who ? 7 : 2)
        t.drawTransparentImage(Art.GIFT, 58, 3)
        t.print("" + run.delivered, 66, 2, 1, image.font8)
        cookieBar(t, run)
    }

    function cookieBar(t: Image, run: Run) {
        const rushing = run.rush > 0
        const full = rushing || run.cookies >= FULL
        const part = rushing ? run.rush / RUSH_TIME : run.cookies / FULL
        t.drawTransparentImage(Art.COOKIE, 98, 2)
        t.drawRect(108, 2, 49, 7, 1)
        // a full bar blinks until it is used
        const color = full && Math.floor(run.time * 6) % 2 ? 1 : 13
        t.fillRect(109, 3, Math.round(47 * part), 5, color)
    }
}
