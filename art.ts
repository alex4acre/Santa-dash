// All the hand-drawn pictures. The colors come from the palette in pxt.json.
namespace Art {
    // Santa without legs, facing right
    export const BODY = img`
        . . . . . 2 2 2 2 . . . . . . .
        . . . . 2 2 2 2 2 2 . . . . . .
        . 1 1 2 2 2 2 2 2 2 2 . . . . .
        . 1 1 . 1 1 1 1 1 1 1 1 . . . .
        . . . . . d d d d f d . . . . .
        . e e e . 1 d d d d d 3 . . . .
        e e e e e 1 1 1 1 1 1 1 . . . .
        e e e e e 2 1 1 1 1 1 1 . . . .
        e 4 e e e 2 2 1 1 1 1 2 . . . .
        e 4 e e e 4 2 2 1 1 2 2 2 . . .
        e e 4 e e 4 2 2 2 2 2 f f . . .
        . e e e f f f f 5 5 f f . . . .
        . . . . 4 2 2 2 2 2 2 . . . . .
        . . . . 1 1 1 1 1 1 1 . . . . .
    `
    export const LEGS = [
        img`
            . . . . . 2 2 . 2 2 . . . . . .
            . . . . . f f f f f f . . . . .
        `,
        img`
            . . . . 2 2 . . . 2 2 . . . . .
            . . . f f . . . . . f f . . . .
        `,
        img`
            . . . . . . 2 2 2 . . . . . . .
            . . . . . f f f f . . . . . . .
        `
    ]
    export const COOKIE = img`
        . . d d d . .
        . d d e d d .
        d e d d d d d
        d d d d e d d
        d d e d d d d
        . d d d e d .
        . . e e e . .
    `
    export const MILK = img`
        . . . . 2 .
        . . . 2 . .
        9 . . 2 . 9
        9 1 1 1 1 9
        9 1 1 1 1 9
        9 1 1 1 1 9
        9 1 1 1 1 9
        . 9 9 9 9 .
    `
    export const GIFT = img`
        . 2 . 2 .
        7 7 2 7 7
        7 7 2 7 7
        2 2 2 2 2
        7 7 2 7 7
    `
    export const SLEIGH = img`
        . 2 2 . . . . . . . . . . . . . . . . . . . . .
        2 2 2 2 . . . . . . . . . . . . . . . . 2 2 . .
        2 2 2 2 2 . . . . . . . . . . . . . . 2 2 2 2 .
        5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 .
        2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 .
        . 2 2 2 5 2 2 2 5 2 2 2 5 2 2 2 5 2 2 2 2 2 . .
        . 4 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 4 . .
        . . 4 4 4 4 4 4 4 4 4 4 4 4 4 4 4 4 4 4 4 . . .
        . . . . 5 . . . . . . . . . . . . 5 . . . . . 5
        . 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 .
    `
    export const REINDEER = [
        img`
            . . . . . . . . d . d . . .
            . . . . . . . . . d d . d .
            . . . . . . . . . e e d . .
            . . . . . . . . . e f e e .
            1 . . . . . . . e e e e e f
            . e e e e e e e e e . . . .
            . e e e e e e e e e . . . .
            . e e e e e e e e . . . . .
            . e d d d d d e e . . . . .
            e e . e . . . e . e e . . .
            e . . . e . . . e . . e . .
        `,
        img`
            . . . . . . . . d . d . . .
            . . . . . . . . . d d . d .
            . . . . . . . . . e e d . .
            . . . . . . . . . e f e e .
            1 . . . . . . . e e e e e f
            . e e e e e e e e e . . . .
            . e e e e e e e e e . . . .
            . e e e e e e e e . . . . .
            . e d d d d d e e . . . . .
            . e e . . . . e e . . . . .
            . . e e . . e e . . . . . .
        `
    ]
    export const CARROT = img`
        . . . 7 7 . 7
        . . . . 7 7 .
        . . d e 7 7 7
        . d e e e . .
        . e e e . . .
        e e e . . . .
        e . . . . . .
    `
    export const UMBRELLA = img`
        . . . . . . . 2 . . . . . . .
        . . . . 2 2 1 1 1 2 2 . . . .
        . . 2 2 2 1 1 1 1 1 2 2 2 . .
        . 2 2 2 2 1 1 1 1 1 2 2 2 2 .
        2 2 2 2 1 1 1 1 1 1 1 2 2 2 2
        2 . 2 . 1 . . e . . 1 . 2 . 2
        . . . . . . . e . . . . . . .
        . . . . . . . e . . . . . . .
        . . . . . . . e . . . . . . .
    `
    // Santa's hat, open as a parachute
    export const HAT = img`
        . . . . . . . 1 1 . . . . . .
        . . . . 2 2 2 1 1 2 2 . . . .
        . . 2 2 2 2 2 2 2 2 2 2 2 . .
        . 2 2 2 2 2 2 2 2 2 2 2 2 2 .
        1 1 1 1 1 1 1 1 1 1 1 1 1 1 1
        . 1 . . . . . . . . . . . 1 .
        . . 1 . . . . . . . . . 1 . .
        . . . 1 . . . . . . . 1 . . .
    `
    export const CANE = img`
        . 1 2 1 .
        2 . . . 2
        1 . . . 1
        . . . . 2
        . . . . 1
        . . . . 2
        . . . . 1
    `
    // A mean little fellow with a scarf, facing left
    export const GRUMP = img`
        . . . . 7 . 7 . . . .
        . . . 7 7 7 7 7 . . .
        . . 7 7 7 7 7 7 7 . .
        . . f f 7 f f 7 7 . .
        . . 5 f 7 5 f 7 7 . .
        . 7 7 7 7 7 7 7 7 . .
        . 7 f f f f 7 7 7 . .
        . a a a a a a a a . .
        . 7 7 7 7 7 7 a 7 7 .
        7 7 6 7 7 7 7 a 7 7 .
        . . 6 7 7 7 7 7 6 . .
        . . 6 6 7 7 6 6 6 . .
        . . 7 7 . . 7 7 . . .
    `
    // Red coat, tall black hat and big teeth, facing left
    export const NUTCRACKER = img`
        . . . f f f f f . . .
        . . . f f f f f . . .
        . . . f f f f f . . .
        . . . f 5 f f f . . .
        . . . 5 5 5 5 5 . . .
        . . . d d d d d 1 . .
        . . . f d f d d 1 . .
        . . . 3 d d 3 d 1 . .
        . . . 1 1 1 1 d 1 . .
        . . . f 1 1 f 1 . . .
        . . 2 5 1 1 5 2 2 . .
        . 2 2 2 5 5 2 2 2 2 .
        . 2 . 2 5 5 2 2 . 2 .
        . d . 5 5 5 5 5 . d .
        . . . 1 1 1 1 1 . . .
        . . . 1 1 . 1 1 . . .
        . . . f f . f f . . .
        . . f f f f f f . . .
    `
    // In his pajamas and nightcap, facing left. The second one is about to throw.
    export const OWNER = [
        img`
            . . . . . 9 9 9 . . .
            . . . . 9 9 9 9 9 . .
            . . . 9 9 9 9 9 9 9 .
            . . . 1 1 1 1 1 1 9 .
            . . . d d d d d e 1 .
            . . f f d f d d d . .
            . . 3 d d d d d d . .
            . . e e e e e d . . .
            . . . d f d d d . . .
            . . 9 9 1 9 9 1 9 . .
            . 9 9 9 1 9 9 1 9 9 .
            . 9 . 9 1 9 9 1 . 9 .
            . d . 9 1 9 9 1 . d .
            . . . 9 1 9 9 1 . . .
            . . . 9 1 9 9 1 . . .
            . . . 9 9 . 9 9 . . .
            . . . 9 9 . 9 9 . . .
            . . 2 2 2 2 2 2 . . .
        `,
        img`
            . . . . . 9 9 9 . . .
            . . . . 9 9 9 9 9 . .
            . . . 9 9 9 9 9 9 9 .
            . . . 1 1 1 1 1 1 9 .
            . . . d d d d d e 1 d
            . . f f d f d d d . 9
            . . 3 d d d d d d . 9
            . . e f f f e d . 9 9
            . . . f f f d d . 9 .
            . . 9 9 1 9 9 1 9 9 .
            . 9 9 9 1 9 9 1 9 . .
            . 9 . 9 1 9 9 1 . . .
            . d . 9 1 9 9 1 . . .
            . . . 9 1 9 9 1 . . .
            . . . 9 1 9 9 1 . . .
            . . . 9 9 . 9 9 . . .
            . . . 9 9 . 9 9 . . .
            . . 2 2 2 2 2 2 . . .
        `
    ]
    // A slipper, a frying pan, an alarm clock and one of Scrooge's money bags
    export const JUNK = [
        img`
            . . . . 3 3 .
            2 2 2 . . 3 3
            2 2 2 2 3 3 3
            1 1 1 1 1 1 1
        `,
        img`
            . f f f . . . . .
            f a a a f . . . .
            f a a a f e e e e
            f a a a f . . . .
            . f f f . . . . .
        `,
        img`
            . 5 . . . 5 .
            . 5 2 2 2 5 .
            . 2 1 f 1 2 .
            . 2 1 f f 2 .
            . 2 1 1 1 2 .
            . . 2 2 2 . .
            . f . . . f .
        `,
        img`
            . . e e . . .
            . . 5 5 5 . .
            . d d d d d .
            d d d f d d d
            d d f f f d d
            d d d f d d d
            . d d d d d .
        `
    ]
    export const CHOCOLATE = MILK.clone()
    CHOCOLATE.replace(1, 14)
    export const NUT = img`
        . d d d .
        d d e d d
        e d e d e
        e e e e e
        . e e e .
    `
    // Facing left
    export const RAT = img`
        . . 3 3 . . . . . . . . .
        . . a a a a a . . . . . 3
        . f a a a a a a a . . 3 .
        3 a a a a a a a a a 3 . .
        . 1 1 a a a a a a a . . .
        . . . 3 . 3 . 3 . 3 . . .
    `
    // The Rat King, facing left. He is drawn twice as big.
    export const RAT_KING = img`
        . . . 5 . 5 . 5 . . . . . . .
        . . . 5 5 5 5 5 . . . . . . .
        . . . 5 2 5 2 5 a a . . . . .
        . . a a a a a a 3 a . . . . .
        . . f 2 a a a a a a . . . . .
        3 a a a a a a a a . . . . . .
        . 1 1 a a a a a 1 . . . . . .
        . . 1 . 1 1 1 1 1 2 . . . . .
        . . a a 2 2 5 2 2 2 2 . . . .
        . . . a a 2 2 2 2 2 2 . . . 3
        . . . . 1 1 1 2 2 2 2 2 . . 3
        . . . . a a a 2 2 2 2 2 . 3 .
        . . . . a a a a 2 2 2 2 3 . .
        . . . . 3 3 . 3 3 1 1 1 . . .
    `
    // Top hat, white whiskers, long coat and a scarf, facing left
    export const SCROOGE = img`
        . . . f f f f f . . .
        . . . f f f f f . . .
        . . . f f f f f . . .
        . . . 4 4 4 4 4 . . .
        . . f f f f f f f . .
        . . . d d d d 1 . . .
        . . 1 f d f d 1 1 . .
        . d d d d d d 1 1 . .
        . . . 1 f f d 1 . . .
        . . . 2 2 2 2 2 . . .
        . . 7 7 2 7 7 7 7 . .
        . 7 7 7 2 7 7 7 7 7 .
        . 7 . 7 5 7 7 7 . 7 .
        . d . 7 7 7 7 7 . d .
        . . . 7 5 7 7 7 7 . .
        . . . 7 7 7 7 7 7 . .
        . . . c c . c c . . .
        . . f f f . f f . . .
    `
    // A lump of coal from Robot Santa, big enough to see at night
    const COAL_LUMP = img`
        . . b b b . .
        . b f f a b .
        b f a f f f b
        b f f f a f b
        b f f f f f b
        . b f a f b .
        . . b b b . .
    `
    // Santa's hat, spinning
    export const THROWN = img`
        . . . 2 2 2 . . .
        1 1 2 2 2 2 2 . .
        1 1 2 2 2 2 2 2 .
        . 1 1 1 1 1 1 1 1
    `
    // Facing left
    export const GOOSE = [
        img`
            . . . . . . 1 1 . . . . .
            . . . . . . 1 1 1 . . . .
            . f f . . . . 1 1 . . . .
            5 f 1 . . . 1 1 1 1 . . .
            . . f f f 1 1 1 1 1 1 1 .
            . . . . 1 1 1 1 1 1 . . .
        `,
        img`
            . f f . . . . . . . . . .
            5 f 1 . . . 1 1 1 1 . . .
            . . f f f 1 1 1 1 1 1 1 .
            . . . . 1 1 1 1 1 1 . . .
            . . . . . . 9 9 1 . . . .
            . . . . . . 9 9 . . . . .
        `
    ]
    export const STAR = img`
        . . . 5 . . .
        . . . 5 . . .
        5 5 5 1 5 5 5
        . 5 1 1 1 5 .
        . . 5 5 5 . .
        . 5 5 . 5 5 .
        . 5 . . . 5 .
    `
    export const BELL = img`
        . . . 2 . . .
        . . 5 5 5 . .
        . 5 1 5 5 5 .
        . 5 1 5 5 5 .
        . 5 5 5 5 5 .
        5 5 5 5 5 5 5
        . . . e . . .
    `
    export const BOOTS = img`
        . 7 7 7 . . .
        . 7 7 7 . . .
        . 7 7 7 . . .
        . 7 7 7 7 7 .
        . 7 7 7 7 7 7
        . 1 . 1 . 1 .
        1 . 1 . 1 . .
    `
    // The big one under the tree
    export const PRESENT = img`
        . . . . 2 2 . 2 2 . . . .
        . . . 2 . . 2 . . 2 . . .
        . . . . 2 2 2 2 2 . . . .
        5 5 5 5 5 2 2 2 5 5 5 5 5
        5 5 5 5 5 2 2 2 5 5 5 5 5
        5 1 5 5 5 2 2 2 5 5 5 1 5
        2 2 2 2 2 2 2 2 2 2 2 2 2
        5 5 5 5 5 2 2 2 5 5 5 5 5
        5 5 1 5 5 2 2 2 5 1 5 5 5
        d d d d d 4 4 4 d d d d d
    `
    export const STOCKING = img`
        1 1 1 1 1 .
        1 1 1 1 1 .
        . 2 2 2 2 .
        . 2 2 2 2 .
        . 2 2 2 2 .
        . 2 2 2 2 2
        . 2 2 2 2 2
        . . 4 4 4 .
    `
    // Facing left
    export const DOG_ASLEEP = img`
        . . . . . . . . . . d d d d d . . . . . .
        . . . . . . . . d d d d d d d d d . . . .
        . . e d d d . d d d d d d d d d d d . . .
        . e e d d d d d d d d d d d d d d d d . .
        . e e f f d d d 1 d d d d d d d d d d d .
        f 1 e 1 d d 2 d 1 1 d d d d e d d d d d .
        1 1 1 1 1 d 2 1 1 1 1 d d d d e d d d d d
        . 1 1 1 1 1 1 1 1 . d d d d d e d d d e e
    `
    export const DOG = [
        img`
            . . . e e . . . . . . . . . . . . . . . .
            . . e e d d . . . . . . . . . . . . . d .
            . . e e d d d . . . . . . . . . . . d d .
            . d d e f d d . . . . . . . . . . . d . .
            f d d d d d d d d d d d d d d d d d d . .
            . 1 1 d d d 2 d d d d e e d d d d d . . .
            . . 3 1 d 2 2 d d d d e e e d d d d . . .
            . . 3 . . 1 1 d d d d d d d d d d d . . .
            . . . . . 1 1 1 1 1 1 1 1 d d d d d . . .
            . . . . . d d . 1 1 . . . d d . . d d . .
            . . . . d d . . . 1 1 . . d . . . . d d .
            . . . . d . . . . . 1 . d d . . . . . d .
        `,
        img`
            . . . e e . . . . . . . . . . . . . . . .
            . . e e d d . . . . . . . . . . . . d . .
            . . e e d d d . . . . . . . . . . . d d .
            . d d e f d d . . . . . . . . . . . . d .
            f d d d d d d d d d d d d d d d d d d d .
            . 1 1 d d d 2 d d d d e e d d d d d . . .
            . . . 1 d 2 2 d d d d e e e d d d d . . .
            . . . . . 1 1 d d d d d d d d d d d . . .
            . . . . . 1 1 1 1 1 1 1 1 d d d d d . . .
            . . . . . . d d 1 . . . . . d d d . . . .
            . . . . . . . d d 1 . . . d d d . . . . .
            . . . . . . d d 1 . . . . . d d . . . . .
        `
    ]
    export const CHIMNEY_TOP = img`
        . 1 1 . . . . . . 1 1 1 .
        1 1 1 1 4 4 4 4 1 1 1 1 1
        4 4 4 4 4 4 4 4 4 4 4 4 4
    `

    // Santa's frames: 0 stand, 1 stride, 2 feet together, 3 squat for a slide
    function frames(green: boolean, flip: boolean, bare = false): Image[] {
        const body = BODY.clone()
        if (bare) {
            // white hair where the hat was
            body.fillRect(0, 0, 16, 3, 0)
            body.fillRect(0, 3, 4, 1, 0)
            body.fillRect(5, 2, 6, 1, 1)
        }
        const all = LEGS.map(l => {
            const p = image.create(16, 16)
            p.drawTransparentImage(body, 0, 0)
            p.drawTransparentImage(l, 0, 14)
            return p
        })
        // sitting low, with his legs out in front
        const squat = image.create(16, 16)
        squat.drawTransparentImage(body, 0, 3)
        squat.fillRect(4, 14, 9, 2, 2)
        squat.fillRect(4, 15, 9, 1, 4)
        squat.fillRect(13, 12, 2, 4, 15)
        all.push(squat)
        for (const p of all) {
            if (green) {
                p.replace(2, 7)
                p.replace(4, 6)
            }
            if (flip) p.flipX()
        }
        return all
    }
    // Player 1 wears red and player 2 wears green.
    export const right = [frames(false, false), frames(true, false)]
    export const left = [frames(false, true), frames(true, true)]
    export const bareRight = [frames(false, false, true), frames(true, false, true)]
    export const bareLeft = [frames(false, true, true), frames(true, true, true)]

    export function mirror(p: Image): Image {
        const q = p.clone()
        q.flipX()
        return q
    }
    export const THROWN_GREEN = THROWN.clone()
    THROWN_GREEN.replace(2, 7)
    JUNK.push(COAL_LUMP)

    // One and a half times as big
    function bigger(p: Image): Image {
        const q = image.create(p.width * 3 >> 1, p.height * 3 >> 1)
        for (let x = 0; x < q.width; x++) for (let y = 0; y < q.height; y++)
            q.setPixel(x, y, p.getPixel(Math.idiv(x * 2, 3), Math.idiv(y * 2, 3)))
        return q
    }
    // A nutcracker made of metal, with a glowing eye and a wind-up key on his back
    const MACHINE = bigger(NUTCRACKER)
    MACHINE.replace(13, 10)
    MACHINE.fillRect(6, 9, 2, 2, 5)
    MACHINE.fillRect(14, 17, 2, 1, 5)

    // Robot Santa, facing right. His head comes off, so it can spin.
    const metal = right[0][0].clone()
    metal.replace(13, 10)
    metal.replace(14, 11)
    metal.setPixel(9, 4, 5)
    metal.setPixel(8, 4, 2)
    metal.setPixel(7, 12, 5)
    metal.setPixel(9, 12, 5)
    function part(head: boolean): Image {
        const p = metal.clone()
        for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++)
            if ((y < 5 || y < 9 && x > 4) != head) p.setPixel(x, y, 0)
        return p.doubled()
    }
    export const ROBOT_BODY = part(false)
    // gold shoulders, rivets, a panel with lights and steel legs
    ROBOT_BODY.replace(14, 11)
    ROBOT_BODY.fillRect(8, 18, 4, 2, 5)
    ROBOT_BODY.fillRect(20, 18, 4, 2, 5)
    ROBOT_BODY.fillRect(13, 20, 7, 5, 12)
    ROBOT_BODY.fillRect(14, 21, 2, 2, 7)
    ROBOT_BODY.fillRect(17, 21, 2, 2, 5)
    ROBOT_BODY.fillRect(14, 24, 5, 1, 9)
    for (let y = 27; y < 30; y++) for (let x = 0; x < 32; x++) if (ROBOT_BODY.getPixel(x, y) == 2) ROBOT_BODY.setPixel(x, y, 11)
    const face = part(true)
    // a steel jaw in place of the beard
    for (let y = 9; y < 18; y++) for (let x = 0; x < 32; x++) if (face.getPixel(x, y) == 1) face.setPixel(x, y, y % 3 == 2 ? 12 : 11)
    const behind = face.clone()
    behind.replace(10, 11)
    behind.replace(5, 11)
    export const ROBOT_HEADS = [face, behind, mirror(face), mirror(behind)]

    export const HAT_GREEN = HAT.clone()
    HAT_GREEN.replace(2, 7)
    export const SLEIGH_LEFT = mirror(SLEIGH)
    export const REINDEER_LEFT = REINDEER.map(mirror)
    export const OWNER_RIGHT = OWNER.map(mirror)
    export const GOOSE_RIGHT = GOOSE.map(mirror)
    export const DOG_RIGHT = DOG.map(mirror)
    export const GRUMP_RIGHT = mirror(GRUMP)
    export const BIG_GRUMP = GRUMP.doubled()
    export const BIG_GRUMP_RIGHT = GRUMP_RIGHT.doubled()
    const KING = RAT_KING.doubled()
    // in the order of Kind, in quest.ts
    export const foesLeft = [GRUMP, BIG_GRUMP, NUTCRACKER, RAT, KING, SCROOGE, SCROOGE, MACHINE]
    export const foesRight = [GRUMP_RIGHT, BIG_GRUMP_RIGHT, mirror(NUTCRACKER), mirror(RAT), mirror(KING), mirror(SCROOGE), mirror(SCROOGE), mirror(MACHINE)]
}
