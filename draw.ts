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

    function santa(t: Image, run: Run, cam: number, who: number) {
        const x = Math.round(run.x - cam) - 8
        const y = Math.round(run.y) - 15
        let frame = 0
        if (run.riding()) frame = 0
        else if (!run.on) frame = 1
        else if (Math.abs(run.vx) > 6) frame = Math.floor(run.stride / 6) % 2 + 1
        const art = run.face > 0 ? Art.right[who][frame] : Art.left[who][frame]
        if (run.rush > 0) for (let i = 1; i < 4; i++)
            t.fillRect(x + 8 - run.face * (6 + i * 6), y + 1 + i * 3, 5, 1, i % 2 ? 5 : 1)
        t.drawTransparentImage(art, x, y)
    }

    // Drawn after Santa, so he sits inside it.
    function sleigh(t: Image, run: Run, cam: number) {
        const s = run.sleigh
        if (!s) return
        const x = Math.round(s.x - cam)
        const y = Math.round(s.y)
        const fast = s.flight != Flight.Waiting
        t.drawLine(x + 11, y - 2, x + 44, y - 3, 5)
        for (let i = 0; i < 2; i++) {
            const bob = Math.round(Math.sin(run.time * (fast ? 9 : 3) + i * 1.5))
            const frame = Math.floor(run.time * (fast ? 7 : 2) + i) % 2
            t.drawTransparentImage(Art.REINDEER[frame], x + 15 + i * 17, y - 8 + bob)
            // the one in front lights the way
            if (i == 1) t.fillRect(x + 15 + 17 + 13, y - 4 + bob, 2, 2, 2)
        }
        t.drawTransparentImage(Art.SLEIGH, x - 12, y - 5)
        if (fast) for (let i = 0; i < 5; i++) {
            const u = (run.time * 2 + i / 5) % 1
            t.setPixel(x - 13 - u * 26, y + Math.sin(i * 5 + run.time * 4) * 5, i % 2 ? 5 : 1)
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
        const cam = run.storm - 14
        t.drawImage(sky, 0, 0)
        houses(t, cam, 0.14, 30, 84, 10, false)
        houses(t, cam, 0.32, 42, 97, 11, true)
        for (const r of run.roofs) house(t, run, r, cam)
        for (const c of run.treats) {
            const p = c.milk ? Art.MILK : Art.COOKIE
            t.drawTransparentImage(p, Math.round(c.x - cam) - 3, Math.round(c.y + Math.sin(run.time * 4 + c.x)) - 3)
        }
        for (const g of run.gifts) t.drawTransparentImage(Art.GIFT, Math.round(g.x - cam) - 2, Math.round(g.y) - 4)
        santa(t, run, cam, who)
        sleigh(t, run, cam)
        for (const p of specks) t.fillRect(p.x - cam, p.y, 2, 2, p.color)
        storm(t, run, cam)
        for (const f of flakes) {
            const x = (f[0] - cam * 0.5 * f[2] - run.time * 15 * f[2]) % 160
            t.setPixel(x < 0 ? x + 160 : x, (f[1] + run.time * 18 * f[2]) % 120, 1)
        }
        if (!playing) return
        hud(t, run, who, lives)
        if (messageTime > 0) {
            const w = message.length * image.font5.charWidth + 6
            t.fillRect(80 - (w >> 1), 107, w, 10, 15)
            centered(t, message, 109, 1, image.font5)
        }
    }

    function hud(t: Image, run: Run, who: number, lives: number) {
        t.fillRect(0, 0, 160, 11, 15)
        t.print((lives ? "P" + (who + 1) + " " : "") + run.metres() + "M", 3, 2, 1, image.font8)
        for (let i = 0; i < lives; i++) t.fillRect(152 - i * 6, 13, 4, 4, who ? 7 : 2)
        t.drawTransparentImage(Art.GIFT, 58, 3)
        t.print("" + run.delivered, 66, 2, 1, image.font8)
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
