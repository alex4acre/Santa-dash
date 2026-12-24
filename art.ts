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
    function frames(green: boolean, flip: boolean): Image[] {
        const all = LEGS.map(l => {
            const p = image.create(16, 16)
            p.drawTransparentImage(BODY, 0, 0)
            p.drawTransparentImage(l, 0, 14)
            return p
        })
        // sitting low, with his legs out in front
        const squat = image.create(16, 16)
        squat.drawTransparentImage(BODY, 0, 3)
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

    export function mirror(p: Image): Image {
        const q = p.clone()
        q.flipX()
        return q
    }
    export const HAT_GREEN = HAT.clone()
    HAT_GREEN.replace(2, 7)
    export const SLEIGH_LEFT = mirror(SLEIGH)
    export const REINDEER_LEFT = REINDEER.map(mirror)
    export const GOOSE_RIGHT = GOOSE.map(mirror)
    export const DOG_RIGHT = DOG.map(mirror)
    export const GRUMP_RIGHT = mirror(GRUMP)
    export const BIG_GRUMP = GRUMP.doubled()
    export const BIG_GRUMP_RIGHT = GRUMP_RIGHT.doubled()
}
