// Bonus rooms. Santa holds down on the right chimney and drops into somebody's
// house. Nothing shows which chimneys they are. There is a fireplace at each end: one goes back
// up, and the other comes out on a different roof. He can take the present from under the tree with him. Some houses have a dog, who wakes up if Santa is noisy.
//
// Each piece of text in ROOMS is one room between the first fireplace and the tree.
// Change them, or add your own:
//   c  cookies            t  table with cookies      m  table with milk
//   s  sofa               b  bookcase with milk on top (put a sofa next to it)
//   d  sleeping dog       .  nothing, just space
class Room { constructor(public things: string, public wall: number) { } }

const ROOMS = [
    new Room("t.sb.", 6),
    new Room("cs.t", 10),
    new Room("m.csb", 8),
    new Room(".t.d.", 10),
    new Room("s..d.c", 6),
    new Room("t.d.sb", 8)
]

const FLOOR = 98                // y of the floor in every room
const FIRE_X = 28               // the middle of the first fireplace
const TIPTOE = 24               // walking speed with down held. This never wakes the dog.
const QUIET = 32                // faster than this makes noise
const INDOOR_SPEED = 74
const DOG_SPEED = 86
const BOOT_TIME = 25            // seconds the spring boots last

enum Power { Bell, Boots }

// Something to stand on. Its top is this high above the floor.
class Furniture { constructor(public kind: string, public x: number, public wide: number, public high: number) { } }

class Dog {
    wake = 0                    // 0 is fast asleep, and at 1 he wakes up
    awake = false
    wait = 0.7                  // a big stretch before he runs
    face = -1
    constructor(public x: number) { this.bed = x }
    bed: number
}

class House {
    age = 0
    view = 0                    // the x of the left edge of the screen
    width: number
    tree: number                // x of the tree
    dog: Dog = null
    furniture: Furniture[] = []
    treats: Treat[] = []
    far: number                 // the middle of the other fireplace
    present = true              // still under the tree
    carrying = false
    private grounded = false
    private nag = 0

    // door is the chimney above the first fireplace, and door.way the one above the other
    constructor(public run: Run, public door: Chimney, public room: Room, public power: Power) {
        const things = room.things
        this.width = 70 + things.length * 34 + 108
        this.tree = this.width - 84
        this.far = this.width - FIRE_X
        for (let i = 0; i < things.length; i++) this.place(things.charAt(i), 82 + i * 34)
    }

    // He drops into the fireplace below this chimney. A dog has gone back to sleep.
    enter(from: Chimney) {
        const run = this.run
        const first = from == this.door
        this.age = 0
        this.nag = 0
        this.grounded = false
        run.x = first ? FIRE_X : this.far
        run.y = FLOOR - 34
        run.vx = 0
        run.vy = 0
        run.face = first ? 1 : -1
        this.view = first ? 0 : this.width - 160
        if (this.dog) this.dog = new Dog(this.dog.bed)
        run.once("TWO FIRES, TWO ROOFS!")
    }

    private add(kind: string, x: number, wide: number, high: number) {
        this.furniture.push(new Furniture(kind, x, wide, high))
    }

    private place(c: string, x: number) {
        if (c == "c") for (let i = -1; i < 2; i++) this.treats.push(new Treat(x + i * 11, FLOOR - (i ? 24 : 29), Food.Cookie))
        else if (c == "t") {
            this.add(c, x, 28, 14)
            for (let i = -1; i < 2; i++) this.treats.push(new Treat(x + i * 8, FLOOR - 19, Food.Cookie))
        } else if (c == "m") {
            this.add(c, x, 28, 14)
            this.treats.push(new Treat(x, FLOOR - 19, Food.Milk))
        } else if (c == "s") this.add(c, x, 34, 11)
        else if (c == "b") {
            this.add(c, x, 28, 38)
            this.treats.push(new Treat(x, FLOOR - 43, Food.Milk))
        } else if (c == "d") this.dog = new Dog(x)
    }

    byFire(x: number) { return Math.abs(this.run.x - x) < 13 && this.grounded }

    step(dt: number) {
        this.age += dt
        this.nag -= dt
        this.moveSanta(dt)
        this.takeTreats()
        const run = this.run
        if (this.dog && this.moveDog(this.dog, dt)) {
            run.leaveHouse(true, run.x > this.width / 2)
            return
        }
        const far = this.byFire(this.far)
        if ((far || this.byFire(FIRE_X)) && this.age > 1) {
            if (run.climb < 0) {
                run.leaveHouse(false, far)
                return
            }
            if (this.nag <= 0) {
                this.nag = 3
                run.tell("PRESS UP TO CLIMB OUT")
            }
        }
        const ahead = clamp(run.x - 80 + run.face * 16, 0, this.width - 160)
        this.view += (ahead - this.view) * Math.min(1, 4 * dt)
    }

    private moveSanta(dt: number) {
        const run = this.run
        // With a dog around he speeds up slowly, so short taps are quiet too.
        const sneak = run.climb > 0
        const max = sneak ? TIPTOE : INDOOR_SPEED
        const push = this.dog && !this.dog.awake ? 75 : 320
        if (run.dir) run.face = run.dir
        run.vx += clamp(run.dir * max - run.vx, -dt * 500, dt * 500) * (run.dir && !sneak && run.vx * run.dir >= 0 ? push / 500 : 1)

        if (run.wantJump > 0 && this.grounded) {
            run.wantJump = 0
            run.vy = -JUMP
            this.grounded = false
            run.play(Sound.Jump)
        }
        if (!run.holdJump && run.vy < -CUT_JUMP) run.vy = -CUT_JUMP

        const oldY = run.y
        run.vy += GRAVITY * dt
        run.x = clamp(run.x + run.vx * dt, 10, this.width - 10)
        run.y += run.vy * dt
        let floor = FLOOR
        for (const f of this.furniture) {
            const top = FLOOR - f.high
            if (Math.abs(run.x - f.x) < f.wide / 2 + 3 && oldY <= top + 1 && top < floor) floor = top
        }
        const was = this.grounded
        this.grounded = run.vy >= 0 && run.y >= floor
        if (this.grounded) {
            if (!was) this.land(run.vy)
            run.y = floor
            run.vy = 0
        }
        run.on = this.grounded ? run.roofs[0] : null
        run.stride += Math.abs(run.vx) * dt
    }

    private land(speed: number) {
        if (speed < 50) return
        const run = this.run
        const sooty = this.age < 1
        for (let i = 0; i < (sooty ? 10 : 3); i++) run.dust(run.x, FLOOR - 2, sooty ? 12 : 13)
        if (this.dog && !sooty) this.dog.wake += 0.4 * this.earshot(this.dog)
    }

    // How well the dog can hear Santa: 1 close by, and less farther away
    private earshot(d: Dog) { return clamp(1.3 - Math.abs(this.run.x - d.x) / 110, 0.15, 1) }

    private takeTreats() {
        const run = this.run
        this.treats = this.treats.filter(t => {
            if (Math.abs(t.x - run.x) > 8 || t.y < run.y - 19 || t.y > run.y + 4) return true
            run.gobble(t.food)
            run.play(Sound.Eat)
            return false
        })
        if (this.present && Math.abs(run.x - this.tree) < 14 && run.y > FLOOR - 12) {
            this.present = false
            this.carrying = true
            run.play(Sound.Deliver)
            for (let i = 0; i < 10; i++) run.dust(this.tree, FLOOR - 8, i % 2 ? 5 : 1)
            run.tell("GOT IT! NOW FIND A FIRE")
        }
    }

    // Returns true when he catches Santa.
    private moveDog(d: Dog, dt: number): boolean {
        const run = this.run
        if (!d.awake) {
            if (this.age > 0.8) run.once("SHH! HOLD DOWN TO TIPTOE")
            const noise = Math.abs(run.vx) - QUIET
            if (noise > 0 && this.grounded) d.wake += noise / 40 * 1.3 * this.earshot(d) * dt
            else d.wake -= 0.25 * dt
            d.wake = Math.max(0, d.wake)
            if (d.wake < 1) return false
            d.awake = true
            run.play(Sound.Woof)
            run.tell("WOOF! RUN!")
            return false
        }
        d.wait -= dt
        const dx = run.x - d.x
        if (d.wait > 0) return false
        if (Math.abs(dx) > 3) {
            d.face = dx < 0 ? -1 : 1
            d.x += d.face * DOG_SPEED * dt
        }
        return Math.abs(dx) < 11 && run.y > FLOOR - 9
    }
}
