// Draws the bonus rooms: a living room on Christmas Eve.
namespace Parlor {
    const BULBS = [2, 5, 9, 1]
    // The parts that never move are painted once, when he comes in.
    let painted: House = null
    let back: Image = null

    function paint(h: House) {
        painted = h
        const w = h.width
        const p = image.create(w, 120)
        back = p
        const wall = h.room.wall
        p.fill(wall)
        for (let x = 4; x < w; x += 12) for (let y = 30; y < 78; y += 12) p.setPixel(x + (y % 24 ? 6 : 0), y, 5)
        // wood along the bottom of the wall, then the floor
        p.fillRect(0, 78, w, 14, 12)
        p.fillRect(0, 78, w, 1, 13)
        for (let x = 0; x < w; x += 16) p.fillRect(x, 80, 1, 12, 15)
        p.fillRect(0, 92, w, 28, 14)
        p.fillRect(0, 92, w, 1, 4)
        for (let y = 100; y < 120; y += 7) {
            p.fillRect(0, y, w, 1, 12)
            for (let x = y % 2 * 20; x < w; x += 44) p.fillRect(x, y - 6, 1, 6, 12)
        }
        // the ceiling
        p.fillRect(0, 11, w, 5, 13)
        p.fillRect(0, 16, w, 1, 12)

        // windows, pictures and wreaths take turns on the wall
        const things = h.room.things
        for (let i = 0; i < things.length; i++) {
            const x = 82 + i * 34
            if (things.charAt(i) == "b") continue
            if (i % 3 == 0) pane(p, x)
            else if (i % 3 == 1) wreath(p, x, 44)
            else picture(p, x, i)
        }
        fireplace(p, FIRE_X)
        fireplace(p, h.far)
        rug(p, w >> 1)
        for (const f of h.furniture) furnish(p, f)
        tree(p, h.tree)
        garland(p, w)
    }

    function pane(p: Image, x: number) {
        p.fillRect(x - 11, 30, 23, 28, 1)
        p.fillRect(x - 9, 32, 19, 24, 15)
        p.fillCircle(x + 4, 39, 4, 5)
        for (let i = 0; i < 9; i++) p.setPixel(x - 8 + i * 7 % 17, 33 + i * 5 % 20, 1)
        p.fillRect(x - 9, 52, 19, 4, 9)
        p.fillRect(x, 32, 1, 24, 1)
        p.fillRect(x - 9, 43, 19, 1, 1)
        // curtains
        p.fillRect(x - 14, 28, 29, 3, 4)
        p.fillRect(x - 14, 31, 5, 27, 2)
        p.fillRect(x + 10, 31, 5, 27, 2)
    }

    function wreath(p: Image, x: number, y: number) {
        for (let i = 0; i < 12; i++) {
            const a = i * 0.524
            p.fillCircle(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 3, 7)
        }
        for (let i = 0; i < 6; i++) p.fillRect(x + Math.cos(i * 1.047) * 7, y + Math.sin(i * 1.047) * 7, 2, 2, 5)
        p.fillRect(x - 5, y + 6, 4, 4, 2)
        p.fillRect(x + 2, y + 6, 4, 4, 2)
        p.fillRect(x - 1, y + 7, 3, 3, 4)
    }

    function picture(p: Image, x: number, n: number) {
        p.fillRect(x - 10, 34, 21, 18, 5)
        p.fillRect(x - 8, 36, 17, 14, n % 2 ? 9 : 3)
        // a snowman, or a gift
        if (n % 2) {
            p.fillCircle(x, 46, 4, 1)
            p.fillCircle(x, 40, 3, 1)
            p.fillRect(x - 2, 36, 4, 2, 15)
        } else p.drawTransparentImage(Art.GIFT, x - 2, 41)
    }

    function fireplace(p: Image, x: number) {
        p.fillRect(x - 17, 17, 35, 40, 4)
        p.fillRect(x - 21, 57, 43, 41, 4)
        for (let y = 21; y < 98; y += 5) {
            const half = y < 57 ? 17 : 21
            p.fillRect(x - half, y, half * 2 + 1, 1, 12)
            for (let k = -half + y % 2 * 5; k < half; k += 10) p.fillRect(x + k, y - 4, 1, 4, 12)
        }
        p.fillRect(x - 24, 54, 49, 4, 14)
        p.fillRect(x - 24, 54, 49, 1, 13)
        p.fillRect(x - 13, 70, 27, 28, 15)
        // candles, and stockings hung with care
        for (let i = 0; i < 2; i++) p.fillRect(x - 19 + i * 37, 48, 2, 6, 1)
        for (let i = 0; i < 3; i++) {
            const s = Art.STOCKING.clone()
            if (i == 1) s.replace(2, 7)
            p.drawTransparentImage(s, x - 17 + i * 14, 59)
        }
    }

    function rug(p: Image, x: number) {
        for (let i = 0; i < 9; i++) p.fillRect(x - 42 - i, 98 + i, 84 + i * 2, 1, i % 4 == 1 ? 5 : 2)
    }

    function furnish(p: Image, f: Furniture) {
        const left = Math.round(f.x - f.wide / 2)
        const top = FLOOR - f.high
        if (f.kind == "s") {
            p.fillRect(left - 1, top - 9, f.wide + 2, 12, 7)
            p.fillRect(left - 1, top - 9, f.wide + 2, 1, 1)
            p.fillRect(left, top, f.wide, 9, 6)
            p.fillRect(left, top, f.wide, 2, 7)
            p.fillRect(left - 3, top - 4, 5, 13, 7)
            p.fillRect(left + f.wide - 2, top - 4, 5, 13, 7)
            p.fillRect(f.x, top + 2, 1, 6, 15)
            p.fillRect(left + 5, top - 7, 7, 7, 2)
            p.fillRect(left, top + 9, 3, 2, 12)
            p.fillRect(left + f.wide - 3, top + 9, 3, 2, 12)
        } else if (f.kind == "b") {
            p.fillRect(left, top, f.wide, f.high, 12)
            p.fillRect(left - 1, top, f.wide + 2, 2, 13)
            for (let row = 0; row < 3; row++) {
                const y = top + 4 + row * 11
                p.fillRect(left + 2, y, f.wide - 4, 9, 15)
                for (let i = 0; i < 7; i++) {
                    const high = 6 + (i * 5 + row * 3) % 3
                    p.fillRect(left + 3 + i * 3, y + 9 - high, 2, high, [2, 7, 9, 5, 3][(i + row * 2) % 5])
                }
            }
        } else {
            p.fillRect(left, top, f.wide, 3, 1)
            for (let i = 0; i < f.wide; i += 4) p.fillRect(left + i, top + 3, 2, 2, 2)
            p.fillRect(left + 2, top + 3, 2, f.high - 3, 13)
            p.fillRect(left + f.wide - 4, top + 3, 2, f.high - 3, 13)
        }
    }

    function tree(p: Image, x: number) {
        p.fillRect(x - 2, 88, 5, 10, 12)
        for (let layer = 0; layer < 3; layer++) {
            const top = 32 + layer * 16
            for (let i = 0; i < 26; i++) {
                const half = Math.round(i * (0.45 + layer * 0.1))
                p.fillRect(x - half, top + i, half * 2 + 1, 1, i > 22 ? 6 : 7)
            }
        }
        for (let i = 0; i < 11; i++) {
            const y = 45 + i * 4
            p.fillCircle(x + Math.sin(i * 2.3) * (y - 34) * 0.28, y, 2, [2, 5, 3][i % 3])
        }
        p.drawTransparentImage(Art.STAR, x - 3, 27)
        // little gifts beside the big one
        for (let i = 0; i < 2; i++) {
            const g = Art.GIFT.doubled()
            g.replace(7, i ? 9 : 10)
            p.drawTransparentImage(g, x - 19 + i * 28, 88)
        }
    }

    function garland(p: Image, w: number) {
        for (let x = 0; x < w; x++) p.fillRect(x, 17 + sag(x), 1, 3, x % 3 ? 7 : 6)
    }
    function sag(x: number) { return Math.round(Math.abs(Math.sin(x * 0.0785)) * 6) }

    export function draw(t: Image, h: House, cam: number) {
        if (painted != h) paint(h)
        const time = h.run.time
        t.drawImage(back, -cam, 0)
        // lights on the garland and the tree take turns
        const beat = Math.floor(time * 3)
        for (let x = 6; x < h.width; x += 10) {
            const n = x / 10 | 0
            t.fillRect(x - cam, 20 + sag(x), 2, 2, (n + beat) % 3 ? BULBS[n % 4] : 12)
        }
        for (let i = 0; i < 9; i++) if ((i + beat) % 3) {
            const y = 43 + i * 5
            t.fillRect(h.tree - cam + Math.cos(i * 2.6) * (y - 34) * 0.3, y, 1, 1, BULBS[(i + 1) % 4])
        }
        // candle flames, and embers in the grate
        for (let side = 0; side < 2; side++) {
            const fx = (side ? h.far : FIRE_X) - cam
            for (let i = 0; i < 2; i++) t.fillRect(fx - 19 + i * 37, 45 - (beat + i) % 2, 2, 3, 5)
            for (let i = 0; i < 6; i++) t.fillRect(fx - 9 + i * 3, 95 - (i + beat) % 2, 3, 3, (i + beat) % 3 ? 14 : 2)
            Draw.arrow(t, fx, 66 + Math.round(Math.sin(time * 6) * 2), -1)
        }

        if (h.present) t.drawTransparentImage(Art.PRESENT, h.tree - 6 - cam, FLOOR - 10)
        for (const f of h.treats) t.drawTransparentImage(f.food == Food.Milk ? Art.MILK : Art.COOKIE, f.x - cam - 3, f.y - 3)
        if (h.dog && !h.dog.awake) sleeper(t, h, h.dog, cam)
    }

    function sleeper(t: Image, h: House, d: Dog, cam: number) {
        const time = h.run.time
        const x = Math.round(d.x - cam)
        // his cushion
        t.fillRect(x - 14, FLOOR - 3, 29, 5, 10)
        t.fillRect(x - 14, FLOOR - 3, 29, 1, 3)
        t.drawTransparentImage(Art.DOG_ASLEEP, x - 10, FLOOR - 9 - (Math.sin(time * 2.5) > 0.6 ? 1 : 0))
        if (d.wake < 0.35) {
            // zzz
            for (let i = 0; i < 2; i++) {
                const u = (time * 0.5 + i / 2) % 1
                t.print("Z", x - 10 - u * 7, FLOOR - 16 - u * 14, 1, image.font5)
            }
            return
        }
        // how close he is to waking up
        t.fillRect(x - 11, FLOOR - 22, 23, 6, 15)
        t.fillRect(x - 10, FLOOR - 21, Math.round(21 * Math.min(1, d.wake)), 4, d.wake > 0.7 ? 2 : 5)
        t.print(d.wake > 0.7 ? "!" : "?", x - 2, FLOOR - 30, 1, image.font5)
    }

    // What is in front of Santa: the dog when he is up, and the present he carries
    export function drawFront(t: Image, h: House, cam: number) {
        const run = h.run
        if (h.carrier) t.drawTransparentImage(Art.PRESENT, Math.round(h.carrier.x - cam) - 6, Math.round(h.carrier.y) - 26)
        const d = h.dog
        if (!d || !d.awake) return
        const x = Math.round(d.x - cam)
        const frame = d.wait > 0 ? 0 : Math.floor(run.time * 10) % 2
        t.drawTransparentImage(d.face < 0 ? Art.DOG[frame] : Art.DOG_RIGHT[frame], x - 10, FLOOR - 12)
        if (d.wait > 0) t.print("WOOF!", clamp(x - 15, 2, 128), FLOOR - 22, 1, image.font5)
    }
}
