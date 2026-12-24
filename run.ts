// The rules of the game: Santa, the roofs and the blizzard. Nothing in this file
// draws or plays sound, so test.ts can play thousands of roofs by itself.
// Distances are pixels, times are seconds, and 10 pixels are one metre.

const METRE = 10
const GRAVITY = 475
const JUMP = 170
const CUT_JUMP = 65             // rising speed left when A is let go early
const FULL = 10                 // cookies for a sugar rush
const RUSH_TIME = 4
const SHOVE = 10                // the blizzard pushes Santa this far ahead of its edge
const LEAD = 68                 // farthest Santa can get ahead of the blizzard

const RIDE_HOUSES = 4           // houses full of chimneys on each sleigh ride
const RIDE_HEIGHT = 36          // y of Santa's boots up there, above every flame

enum Snow { Packed, Ice, Loose }
enum Sound { Jump, Drop, Deliver, Miss, Eat, Rush, Rumble, Sleigh, Hurt, Stomp, Woof, Magic, Wind, Slide, Throw, Hey, Land, Catch, Crack, Burn, Grow, Shrink, Steam }
enum Indoors { No, Cozy, Dog }  // what is down a chimney (see house.ts)

// How far between easy (0) and hard (1) the game is at a distance in metres.
function ramp(m: number) { return 1 - Math.exp(-Math.max(0, m) / 700) }
// How hard the game is: easy, normal, hard
const STORM_SCALE = [0.8, 1, 1.12]      // how fast the blizzard is
const GUST_WAIT = [18, 13, 9]           // seconds between gusts, more or less
const GUST_DRAG = [0.55, 0.45, 0.36]    // his speed against the wind

const UPHILL = 2.8              // how much a slope slows him down on the way up
const SLIDE = 1.6               // sliding speed, compared to running
const GUST_LENGTH = 150
const HELD_BACK = 0.35          // wind from the right slows the blizzard too
const HAT_TIME = 0.9            // how long the hat works as a parachute in one jump
const UMBRELLA_TIME = 25        // seconds before the umbrella breaks

const TWO_PLAYER_STORM = 0.09   // extra blizzard speed for every metre, with two players
function stormSpeed(m: number) { return 37 + 54 * ramp(m) }
function runSpeed(m: number) { return 68 + 41 * ramp(m) }

function between(a: number, b: number) { return a + Math.random() * (b - a) }
function clamp(v: number, a: number, b: number) { return Math.max(a, Math.min(b, v)) }

class Chimney {
    delivered = false
    inside = Indoors.No
    way: Chimney = null         // the chimney at the other end of the house
    house: House = null         // the room below, once he has been there
    tried = false               // he knows that there is no way in
    constructor(public x: number, public y: number, public fiery: boolean, public phase: number) { }
}

class Roof {
    chimneys: Chimney[] = []
    drifts: number[] = []       // x of each pile of deep snow
    sink = 0                    // how far a collapsing roof has dropped
    sinkSpeed = 0
    timer = -1                  // loose snow: seconds until it goes
    color = 6
    festive = false             // lined with chimneys for a sleigh ride
    constructor(public x: number, public w: number, public y0: number, public y1: number, public snow: Snow) { }
    top(x: number) {
        return this.y0 + (this.y1 - this.y0) * clamp((x - this.x) / this.w, 0, 1) + this.sink
    }
    end() { return this.x + this.w }
    // How steep it is: more than 0 is downhill to the right.
    slope() { return (this.y1 - this.y0) / this.w }
    // His running speed in a direction: 1, or less when that is uphill
    pace(dir: number) { return 1 - clamp(-this.slope() * dir * UPHILL, 0, 0.4) }
}

enum Food { Cookie, Milk, Carrot, Umbrella, Chocolate }
class Treat { constructor(public x: number, public y: number, public food: Food) { } }
class Gift { vy = 15; constructor(public x: number, public y: number, public vx: number) { } }

// Waits above a roof, carries Santa once he lands on it, then flies away.
enum Flight { Waiting, Riding, Leaving }
class Sleigh {
    flight = Flight.Waiting
    pilot: Run = null
    constructor(public x: number, public y: number) { }     // y is the seat
}

// Wind as tall as the screen, so nobody can jump over it. x is its front edge.
class Gust {
    constructor(public x: number, public dir: number, public speed: number) { }
    covers(x: number) {
        const behind = (this.x - x) * this.dir
        return behind > 0 && behind < GUST_LENGTH
    }
}

// Lives in one of the houses. Now and then he climbs his ladder and throws things.
const GIANT_HITS = 3            // how many hits before a giant is small again
const OWNER_TALL = 18
const OWNER_WAIT = [5, 3.5, 2.5]        // seconds between visits on easy, normal and hard
const OWNER_CHANCE = 0.45               // how many houses have a ladder in the endless run
const THROWN_FALL = 300                 // gravity for slippers and pans
class Homeowner {
    out = 0                     // 0 is down in his house and 1 is up at the roof
    angry = false               // on his way up, or there already
    happy = false               // got a present, and went back to bed
    clock = between(0, 0.8)
    left = 0                    // things still to throw
    face = -1
    constructor(public x: number, public home: Roof) { }
    // y of his slippers
    feet() {
        const top = this.home.top(this.x)
        return top + 8 + (1 - this.out) * (130 - top)
    }
}

class Junk {
    vy = -THROWN_FALL * 0.4
    age = 0
    constructor(public x: number, public y: number, public vx: number, public kind: number) { }
}

const DRIFT_WIDTH = 26
const PORTAL = 260              // at least this far from one chimney to the other
const WIPE = 0.4                // seconds for the screen to open

class Run {
    // Santa: x is his middle, y is the bottom of his boots
    x = 20
    y = 85
    vx = 0
    vy = 0
    face = 1
    stride = 0
    on: Roof = null

    // buttons, set from outside
    dir = 0
    holdJump = false
    climb = 0                   // 1 while down is held, -1 for up

    storm = -48
    time = 0
    farthest = 0
    delivered = 0
    cookies = 0
    rush = 0
    ending = ""                 // why the run ended, or "" while it is going
    roofs: Roof[] = []
    treats: Treat[] = []
    gifts: Gift[] = []
    sleigh: Sleigh = null
    gusts: Gust[] = []
    sliding = false             // squatting down on a slope
    owners: Homeowner[] = []
    junk: Junk[] = []           // what they threw
    might = 0                   // a giant after chocolate milk: hits left
    grow = 0                    // growing right now
    safe = 0                    // seconds when nothing can hit him
    bareHead = false            // his hat is flying around (see quest.ts)
    hat = false                 // his hat is open as a parachute
    umbrella = 0                // seconds of umbrella left
    house: House = null         // the room he is in, if he is in one
    wipe = 0                    // the screen opens up when he goes in or out
    bell = false                // saves him once
    boots = 0                   // seconds of spring boots left

    say: (message: string) => void = null
    sound: (s: Sound) => void = null
    puff: (x: number, y: number, color: number) => void = null

    protected trapped = false     // a chimney is blocking his way right now
    protected moving = false      // the blizzard waits for the first step
    wantJump = 0                // A was pressed this recently
    protected ledge = 0           // was on a roof this recently
    protected airJump = false
    protected rising = false
    protected wait = 0
    protected hatLeft = HAT_TIME
    protected gustTimer = 6
    protected lastUmbrella = 0
    protected lastChocolate = 0
    protected metOwner = false
    protected lastMilk = 0
    protected nextSleigh = 120    // metres
    protected nextHouse = 30      // metres
    protected hadIce = false
    told: string[] = []

    // twoPlayer makes the blizzard keep gaining until nobody can outrun it.
    // quest is the campaign (see quest.ts): no blizzard, and Santa can go back.
    // duo is two Santas at once (see duo.ts): no sleigh and no bonus rooms.
    constructor(public twoPlayer = false, public quest = false, public duo = false, public hard = 1) {
        while (!quest && this.roofs.length < 5) this.addRoof()
    }

    // The x of the left edge of the screen
    camera() { return this.house ? this.house.view : this.storm - 14 }
    topSpeed(m: number) { return runSpeed(m) }
    stormPace(m: number) {
        const pace = stormSpeed(m) * STORM_SCALE[this.hard]
        if (!this.twoPlayer) return pace
        return Math.min(runSpeed(m) * 1.3, pace + Math.max(0, m) * TWO_PLAYER_STORM * STORM_SCALE[this.hard])
    }

    metres() { return Math.floor(this.farthest) }
    // Fires flare up and die down again. Only a flare burns.
    burning(c: Chimney) { return c.fiery && (this.time + c.phase) % 2.1 < 0.95 }

    // ------------------------------------------------------------ buttons
    jump() {
        this.holdJump = true
        this.wantJump = 0.12
        // On the way down, a second press opens his hat, unless he is about to land.
        if (this.house || this.on || this.ledge > 0 || this.airJump || this.umbrella > 0 || this.bareHead || this.riding()) return
        if (this.vy < 0 || this.hatLeft <= 0) return
        const soon = this.vy * 0.12 + 3
        for (const r of this.roofs) if (this.x > r.x && this.x < r.end()) {
            const far = r.top(this.x) - this.y
            if (far > -2 && far < soon) return
        }
        this.hat = true
        this.wantJump = 0
        this.play(Sound.Drop)
    }

    // How far his body reaches up, and to each side of where a normal Santa ends
    giant() { return this.might > 0 }
    tall() { return this.giant() ? 30 : 15 }
    extra() { return this.giant() ? 5 : 0 }

    protected growBig() {
        if (!this.giant()) this.grow = 0.7
        this.might = GIANT_HITS
        this.play(Sound.Grow)
        this.tell("YOU ARE A GIANT!")
    }

    // A hit takes some of a giant's bar, and the last one makes him small again.
    // Returns false if he was small already.
    protected shrink(): boolean {
        if (!this.giant()) return false
        this.might--
        this.grow = 0
        this.safe = 1.5
        this.play(this.giant() ? Sound.Hurt : Sound.Shrink)
        for (let i = 0; i < 12; i++) this.dust(this.x, this.y - 14, i % 2 ? 14 : 1)
        return true
    }

    // The umbrella opens by itself while A is held on the way down.
    gliding() { return this.umbrella > 0 && this.holdJump && !this.on && !this.riding() && this.vy > -80 && !this.rising }

    drop() {
        if (this.house) return
        if (this.wait > 0) return
        this.wait = this.riding() ? 0.2 : 0.28
        this.gifts.push(new Gift(this.x, this.y - 6, this.vx * 0.35))
        this.play(Sound.Drop)
    }

    // Down goes into a house if there is one to go into. Otherwise it's a rush.
    pressDown() { if (!this.house && !this.houseBelow(26, 40) && !this.canSlide()) this.startRush() }

    // Up throws his hat, but only in the campaign.
    pressUp() { }

    // Only on a slope, with his boots on the roof and not on a chimney
    protected canSlide() {
        const r = this.on
        return r != null && Math.abs(r.slope()) > 0.03 && this.y > r.top(this.x) - 3
    }

    startRush() {
        if (this.cookies < FULL || this.rush > 0 || this.riding()) return
        this.cookies = 0
        this.rush = RUSH_TIME
        this.airJump = true
        this.play(Sound.Rush)
        this.tell("SUGAR RUSH! JUMP TWICE")
    }

    // ------------------------------------------------------------ level
    protected addRoof() {
        const last = this.roofs.length ? this.roofs[this.roofs.length - 1] : null
        if (!last) {
            const first = new Roof(-90, 260, 85, 85, Snow.Packed)
            first.chimneys.push(new Chimney(118, 74, false, 0))
            this.roofs.push(first)
            return
        }
        const m = last.end() / METRE
        const run = runSpeed(m)

        let snow = Snow.Packed
        const k = Math.random()
        if (m > 45 && (k < 0.34 || !this.hadIce)) { snow = Snow.Ice; this.hadIce = true }
        else if (m > 130 && k < 0.52) snow = Snow.Loose

        const w = run * between(1.7, 2.9)
        const y0 = clamp(last.y1 + between(-15, 14), 62, 98)
        let y1 = y0
        if (m > 80 && snow != Snow.Loose && Math.random() < 0.35)
            y1 = clamp(y0 + between(-0.1, 0.17) * w, 62, 100)

        // The gap is always a fraction of what a running jump can clear.
        const up = last.y1 - y0
        const air = (JUMP + Math.sqrt(JUMP * JUMP - 2 * GRAVITY * up)) / GRAVITY
        const gap = run * last.pace(1) * air * between(0.36, 0.45 + 0.15 * ramp(m))
        const r = new Roof(last.end() + gap, w, y0, y1, snow)
        r.color = [6, 4, 11, 14][Math.randomRange(0, 3)]

        if (m > this.nextSleigh && !this.sleigh && !this.duo) {
            // An empty, flat roof, so there is time to line up the jump.
            this.nextSleigh = m + between(280, 420)
            r.snow = Snow.Packed
            r.y1 = r.y0
            this.sleigh = new Sleigh(r.x + w * 0.5, r.y0 - 23)
        } else if (snow != Snow.Loose) {
            // Leave room to land a full jump after each obstacle, even downhill.
            if (w > run * 2.5 && Math.random() < 0.7) {
                this.addChimney(r, 0.34, m)
                if (Math.random() < 0.5) this.addChimney(r, 0.68, m)
                else r.drifts.push(r.x + w * 0.68)
            } else if (Math.random() < 0.75) this.addChimney(r, between(0.46, 0.57), m)
            else if (m > 30) r.drifts.push(r.x + w * between(0.4, 0.52))
        }
        // the first ladder comes early, so everybody meets one
        if (m > 30 && r.snow != Snow.Loose && (!this.sleigh || this.sleigh.x < r.x)
            && (!this.metOwner || Math.random() < OWNER_CHANCE)) {
            this.metOwner = true
            this.owners.push(new Homeowner(r.x + w * 0.84, r))
        }
        if (Math.random() < 0.6) {
            const high = Math.min(last.y1, y0)
            for (let i = 0; i < 3; i++)
                this.treats.push(new Treat(last.end() + gap * (i + 0.5) / 3, high - (i == 1 ? 27 : 22), Food.Cookie))
        }
        if (m > 110 && m - this.lastChocolate > 330) {
            this.lastChocolate = m
            this.treats.push(new Treat(r.x + w * 0.22, r.top(r.x + w * 0.22) - 14, Food.Chocolate))
        } else if (m > 80 && m - this.lastUmbrella > 260) {
            this.lastUmbrella = m
            this.treats.push(new Treat(r.x + w * 0.2, r.top(r.x + w * 0.2) - 14, Food.Umbrella))
        } else if (m > 90 && m - this.lastMilk > 190) {
            this.lastMilk = m
            this.treats.push(new Treat(r.x + w * 0.25, r.top(r.x + w * 0.25) - 22, Food.Milk))
        }
        this.roofs.push(r)
    }

    protected addChimney(r: Roof, part: number, m: number) {
        const x = r.x + r.w * part
        const c = new Chimney(x, r.top(x) - between(9, 12), m > 200 && Math.random() < 0.45, between(0, 2))
        r.chimneys.push(c)
        if (m < this.nextHouse || this.duo) return
        this.nextHouse = m + between(45, 95)
        c.fiery = false
        c.inside = Math.random() < 0.5 ? Indoors.Dog : Indoors.Cozy
    }

    // ------------------------------------------------------------ bonus rooms
    // Everybody who goes into the houses together: only him, or both in co-op
    crew(): Run[] { return [this] }
    // Gives another Santa what they have in common.
    pass(to: Run) { }
    // Free to go in, whatever he was doing
    protected dropAll() { }

    // A chimney with a house to visit, if one is this close under his boots
    protected houseBelow(wide: number, deep: number): Chimney {
        if (this.riding()) return null
        for (const r of this.roofs) for (const c of r.chimneys) {
            const top = c.y + r.sink
            if (c.inside != Indoors.No && Math.abs(this.x - c.x) < wide && this.y <= top + 1 && this.y > top - deep) return c
        }
        return null
    }

    // Returns true while he is in a house, and the world outside waits.
    protected indoors(dt: number): boolean {
        this.wipe -= dt
        const crew = this.crew()
        if (this.house) {
            for (const one of crew) one.wantJump -= dt
            this.house.step(dt)
            return true
        }
        let door: Chimney = null
        for (const one of crew) {
            one.boots = Math.max(0, one.boots - dt)
            if (door || one.climb <= 0 || !one.on) continue
            door = one.houseBelow(9, 3)
            if (!door) this.tryChimney(one)
        }
        if (!door) return false
        if (crew.some(one => one.giant())) {
            this.once("TOO BIG FOR THE CHIMNEY!")
            return false
        }
        if (!door.way) this.findWay(door)
        if (!door.house) {
            const rooms = ROOMS.filter(r => (r.things.indexOf("d") >= 0) == (door.inside == Indoors.Dog))
            const power = this.bell || Math.random() < 0.5 ? Power.Boots : Power.Bell
            door.house = new House(this, door, rooms[Math.randomRange(0, rooms.length - 1)], power)
            if (door.way.way == door) door.way.house = door.house       // it works both ways
        }
        for (const one of crew) {
            one.house = door.house
            one.wantJump = 0
            one.dropAll()
        }
        door.house.enter(door)
        this.wipe = WIPE
        this.play(Sound.Drop)
        return true
    }

    // Holding down on a chimney without a house says so, once.
    private tryChimney(one: Run) {
        if (this.duo) return
        for (const r of this.roofs) for (const c of r.chimneys) {
            const top = c.y + r.sink
            if (c.tried || c.inside != Indoors.No || Math.abs(one.x - c.x) >= 9 || one.y > top + 1 || one.y <= top - 3) continue
            c.tried = true
            this.tell("TOO NARROW! TRY ANOTHER")
        }
    }

    // In the endless run the other fireplace comes up a few roofs ahead.
    protected findWay(door: Chimney) {
        for (let i = 0; !door.way; i++) {
            if (i == this.roofs.length) this.addRoof()
            for (const c of this.roofs[i].chimneys) if (!door.way && c.x > door.x + PORTAL) door.way = c
        }
        door.way.fiery = false
        door.way.tried = true
    }

    // Up a chimney again, with the present unless the dog got him.
    leaveHouse(caught: boolean, far: boolean) {
        const h = this.house
        const door = far ? h.door.way : h.door
        const crew = this.crew()
        this.wipe = WIPE
        for (let i = 0; i < crew.length; i++) {
            const one = crew[i]
            one.house = null
            one.x = door.x + (crew.length > 1 ? i * 6 - 3 : 0)
            one.y = door.y - 2
            for (const r of this.roofs) if (r.chimneys.indexOf(door) >= 0) one.y += r.sink
            one.vx = 0
            one.vy = -150
            one.on = null
            one.ledge = 0
            one.wantJump = 0
            one.rising = false
            one.airJump = true
            one.trapped = false
        }
        if (!this.quest) {
            this.storm = this.x - 55        // a fair start
            // the blizzard has the first chimney by now
            if (far) h.door.inside = Indoors.No
        }
        for (let i = 0; i < 8; i++) this.dust(this.x, this.y, i % 2 ? 12 : 1)
        if (caught) this.tell(h.carrier ? "THE DOG TOOK IT BACK!" : "THE DOG CHASED YOU OUT!")
        else if (h.carrier) {
            this.play(Sound.Magic)
            if (h.power == Power.Bell) {
                for (const one of crew) one.bell = true
                this.tell("MAGIC BELL! SAVES YOU ONCE")
            } else {
                for (const one of crew) one.boots = BOOT_TIME
                this.tell("SPRING BOOTS! JUMP TWICE")
            }
        } else {
            this.play(Sound.Jump)
            if (far) this.tell("A DIFFERENT ROOF!")
        }
        if (caught && h.carrier) h.present = true
        h.carrier = null
    }

    // The bell rings instead of something bad happening.
    protected ringBell(): boolean {
        if (!this.bell) return false
        this.bell = false
        this.play(Sound.Magic)
        for (let i = 0; i < 14; i++) this.dust(this.x, Math.min(this.y, 112) - 8, i % 2 ? 5 : 1)
        this.tell("THE BELL SAVED YOU!")
        return true
    }

    // ------------------------------------------------------------ one tick
    step(dt: number) {
        if (this.ending) return
        this.time += dt
        if (this.indoors(dt)) return
        this.wait -= dt
        this.safe -= dt
        this.ledge -= dt
        this.wantJump -= dt
        this.rush = Math.max(0, this.rush - dt)
        const m = this.x / METRE

        if (m > 50) this.blow(dt, m)
        this.moveSleigh(dt)
        this.board(dt, m)
        if (this.riding()) this.ride(dt, m)
        else this.moveSanta(dt, m)
        this.moveOwners(dt, [this])
        this.meetOwners()
        this.moveRoofs(dt)
        this.gifts = this.gifts.filter(g => this.moveGift(g, dt))
        this.treats = this.treats.filter(t => this.keepTreat(t))

        if (this.dir) this.moving = true
        if (this.moving) this.storm += this.stormPace(m) * (this.wind() < 0 ? HELD_BACK : 1) * dt
        this.storm = Math.max(this.storm, this.x - LEAD)
        this.farthest = Math.max(this.farthest, (this.x - 20) / METRE)

        while (this.roofs[0].end() < this.storm - 50) this.roofs.shift()
        while (this.roofs[this.roofs.length - 1].x < this.storm + 340) this.addRoof()

        if (this.ending) return
        if (this.y > 140) {
            if (this.ringBell()) this.fling(-330)
            else this.ending = "YOU FELL!"
        } else if (this.trapped && this.storm > this.x + 1) {
            if (this.ringBell()) this.fling(-200)
            else this.ending = "SNOWED IN!"
        }
    }

    // Throws him up in the air, with a jump to spare and the blizzard behind him.
    private fling(speed: number) {
        this.vy = speed
        this.y = Math.min(this.y, 139)
        this.vx = this.topSpeed(this.x / METRE)
        this.on = null
        this.ledge = 0
        this.rising = false
        this.airJump = true
        this.trapped = false
        this.storm = Math.min(this.storm, this.x - 50)
    }

    riding() { return this.sleigh != null && this.sleigh.flight == Flight.Riding }

    // ------------------------------------------------------------ wind
    // Starts new gusts and moves the ones that are here
    protected blow(dt: number, m: number) {
        const left = this.camera()
        this.gustTimer -= dt
        if (this.gustTimer <= 0 && !this.riding()) {
            this.gustTimer = GUST_WAIT[this.hard] * between(0.7, 1.3)
            // They start off the screen, so there is time to get ready. One from the
            // left has to be fast enough to catch him.
            if (Math.random() < 0.5) this.gusts.push(new Gust(left - 60, 1, this.topSpeed(m) + 45))
            else this.gusts.push(new Gust(left + 260, -1, 60))
            this.once("WIND! PUSH OR RIDE IT")
            this.play(Sound.Wind)
        }
        for (const g of this.gusts) g.x += g.dir * g.speed * dt
        this.gusts = this.gusts.filter(g => g.dir > 0 ? g.x - GUST_LENGTH < left + 170 : g.x + GUST_LENGTH > left - 10)
    }

    // 1 or -1 while the wind is on him, or 0
    wind(): number {
        if (!this.riding()) for (const g of this.gusts) if (g.covers(this.x)) return g.dir
        return 0
    }

    // Slows his fall with the umbrella or the hat
    protected float(dt: number, wind: number) {
        this.umbrella = Math.max(0, this.umbrella - dt)
        if (this.gliding()) {
            // the wind carries him up, but not out of the sky
            if (wind) this.vy = Math.max(this.y > 36 ? -75 : 0, this.vy - (GRAVITY + 420) * dt)
            else this.vy = Math.min(this.vy, 36)
        } else if (this.hat) {
            this.hatLeft -= dt
            if (!this.holdJump || this.hatLeft <= 0) this.hat = false
            else this.vy = Math.min(this.vy, 40)
        }
    }

    protected openUmbrella() {
        this.umbrella = UMBRELLA_TIME
        this.hat = false
        this.gustTimer = Math.min(this.gustTimer, 3)    // something to fly in
        this.tell("UMBRELLA! HOLD A IN WIND")
    }

    // ------------------------------------------------------------ homeowners
    // The world's part: climbing and throwing
    protected moveOwners(dt: number, santas: Run[]) {
        const left = this.camera()
        for (const o of this.owners) {
            let target = santas[0]
            for (const s of santas) if (Math.abs(s.x - o.x) < Math.abs(target.x - o.x)) target = s
            const dx = target.x - o.x
            o.out = clamp(o.out + (o.angry ? 1.2 : -1.6) * dt, 0, 1)
            if (o.happy) continue
            if (!o.angry) {
                const near = Math.abs(dx) < 130 && o.x > left - 5 && o.x < left + 165
                if (near && o.out <= 0 && !target.riding()) o.clock -= dt
                if (o.clock > 0) continue
                o.angry = true
                o.left = this.hard + 1
                o.clock = 0.35
                this.once("HEY! GET OFF MY ROOF!")
                this.play(Sound.Hey)
                continue
            }
            o.face = dx < 0 ? -1 : 1
            if (o.out < 1) continue
            o.clock -= dt
            if (o.clock > 0) continue
            if (o.left <= 0 || Math.abs(dx) > 150) {
                o.angry = false
                o.clock = OWNER_WAIT[this.hard] * between(0.6, 1.4)
                continue
            }
            // high and slow, to about where Santa is going
            o.left--
            o.clock = 0.9
            const aim = clamp((dx + target.vx * 0.75 + between(-22, 22)) / 0.85, -125, 125)
            this.junk.push(new Junk(o.x + o.face * 5, o.feet() - 14, aim, Math.randomRange(0, 2)))
            this.play(Sound.Throw)
        }
        for (const j of this.junk) {
            j.age += dt
            j.vy += THROWN_FALL * dt
            j.x += j.vx * dt
            j.y += j.vy * dt
        }
        this.junk = this.junk.filter(j => {
            if (j.y > 130) return false
            for (const r of this.roofs) if (j.vy > 0 && j.x > r.x && j.x < r.end() && j.y > r.top(j.x) && j.y < r.top(j.x) + 12) {
                // a money bag bursts
                for (let i = 0; i < 4; i++) this.dust(j.x, j.y, j.kind == 3 ? 5 : 1)
                return false
            }
            return true
        })
        this.owners = this.owners.filter(o => this.quest || o.x > left - 40)
    }

    // This Santa's part: getting hit, and jumping on their heads
    protected meetOwners() {
        if (this.riding()) return
        for (const o of this.owners) {
            const head = o.feet() - OWNER_TALL
            if (o.out < 0.6 || !o.angry || this.vy < 20 || Math.abs(this.x - o.x) > 8 || this.y < head || this.y > head + 9) continue
            // as high as a jump, with one to spare: there may be a gap ahead
            this.vy = -JUMP
            this.airJump = true
            this.on = null
            this.ledge = 0
            this.rising = false
            this.sendDown(o)
        }
        if (this.safe > 0) return
        for (const j of this.junk) if (Math.abs(j.x - this.x) < 7 + this.extra() && j.y > this.y - this.tall() && j.y < this.y + 2) {
            const it = j
            this.junk = this.junk.filter(k => k != it)
            this.hitByJunk(j.x)
            return
        }
    }

    protected sendDown(o: Homeowner) {
        o.angry = false
        o.clock = OWNER_WAIT[this.hard] * 1.5
        this.play(Sound.Stomp)
        for (let i = 0; i < 6; i++) this.dust(o.x, o.feet() - 12, i % 2 ? 9 : 1)
    }

    // He stumbles and drops some cookies. It never spoils a jump.
    protected hitByJunk(fromX: number) {
        if (this.shrink()) return
        this.safe = 1.2
        if (this.rush > 0) return
        this.cookies = Math.max(0, this.cookies - 2)
        const r = this.on
        // not when he is just about to jump
        const busy = r != null && (r.end() - this.x < 50 || r.chimneys.some(c => c.x > this.x && c.x - this.x < 50))
        if (r && !busy) this.vx *= 0.4
        this.play(Sound.Hurt)
        for (let i = 0; i < 5; i++) this.dust(this.x, this.y - 10, i % 2 ? 13 : 1)
    }

    // ------------------------------------------------------------ sleigh
    // Has he just landed on it?
    protected board(dt: number, m: number) {
        const s = this.sleigh
        if (!s) return
        if (s.flight == Flight.Waiting) {
            if (s.x - this.x < 90) this.once("JUMP ON THE SLEIGH!")
            // his boots come down through the seat during this tick
            const falling = this.vy >= 0 && this.y <= s.y && this.y + (this.vy + GRAVITY * dt) * dt >= s.y
            if (falling && Math.abs(this.x - s.x) < 14) {
                s.flight = Flight.Riding
                s.pilot = this
                this.sliding = false
                this.hat = false
                this.on = null
                this.wantJump = 0
                this.ledge = 0
                this.trapped = false
                this.play(Sound.Sleigh)
                this.takeOff(m)
            }
        }
    }

    protected moveSleigh(dt: number) {
        const s = this.sleigh
        if (!s) return
        if (s.flight == Flight.Leaving) {
            s.x += 190 * dt
            s.y -= 45 * dt
        }
        if (s.x < this.storm - 60 || s.y < -30) this.sleigh = null
    }

    protected takeOff(m: number) {
        this.tell("UP AND AWAY! PRESS B")
        this.lineUpHouses(m)
    }

    // Fills the next houses with chimneys, starting past the edge of the screen.
    protected lineUpHouses(m: number) {
        let left = RIDE_HOUSES
        for (let i = 0; left > 0; i++) {
            if (i == this.roofs.length) this.addRoof()
            const r = this.roofs[i]
            if (r.x < this.x + 95) continue
            r.festive = true
            r.snow = Snow.Packed
            r.drifts = []
            r.chimneys = []
            for (const part of [0.2, 0.5, 0.8]) this.addChimney(r, part, 0)
            left--
        }
    }

    // The sleigh flies over everything. After the last festive house it lets him
    // off at the start of a roof, so he always has somewhere to land.
    protected ride(dt: number, m: number) {
        const s = this.sleigh
        this.vx = Math.min(runSpeed(m) * 1.5, this.vx + 130 * dt)
        this.vy = 0
        this.face = 1
        this.x += this.vx * dt
        this.y += (RIDE_HEIGHT - this.y) * Math.min(1, 3 * dt)
        s.x = this.x
        s.y = this.y
        const land = !this.roofs.some(r => r.festive && r.end() > this.x)
            && this.roofs.some(r => this.x > r.x + 4 && this.x < r.x + 4 + r.w * 0.1)
        if (!land) return
        s.flight = Flight.Leaving
        this.vx = runSpeed(m)
        this.vy = 0
        this.wantJump = 0
        this.airJump = true         // one spare jump to steer the landing
        this.play(Sound.Sleigh)
        this.tell("BACK TO THE ROOFS!")
    }

    protected moveSanta(dt: number, m: number) {
        this.grow = Math.max(0, this.grow - dt)
        const rushing = this.rush > 0
        const sure = this.boots > 0         // boots grip anything
        const on = this.on
        let max = this.topSpeed(m) * (rushing ? 1.4 : 1)
        let push = 425
        let grip = 475
        if (!on) { push = 275; grip = 62 }
        else if (on.snow == Snow.Ice && !rushing && !sure) {
            push = 130
            grip = 22
            this.once("ICE! HARD TO STOP")
        }
        const slid = this.sliding
        this.sliding = this.climb > 0 && this.canSlide()
        if (this.sliding) {
            max = this.topSpeed(m) * SLIDE
            if (!slid) this.play(Sound.Slide)
        } else if (on) {
            if (this.dir) max *= on.pace(this.dir)
            if (on.slope() > 0.04 && this.dir > 0) this.once("DOWNHILL! HOLD DOWN")
        }
        // sliding goes right through deep snow
        if (on && !rushing && !sure && !this.sliding) for (const d of on.drifts) if (Math.abs(this.x - d) < DRIFT_WIDTH / 2) {
            max *= 0.42
            grip = 650
            this.once("DEEP SNOW! JUMP IT")
        }

        const wind = this.wind()
        const flying = wind != 0 && this.gliding()
        if (wind && !flying) {
            if (this.dir == wind) max *= 1.3
            else if (this.dir) {
                max *= GUST_DRAG[this.hard]
                // a jump that started before the wind came still gets across
                if (on) grip = Math.max(grip, 250)
            }
        }
        if (this.hat) {
            // a parachute drags
            max = Math.min(max, 45)
            grip = 150
        }

        const speed = Math.abs(this.vx)
        if (this.dir) this.face = this.dir
        if (this.sliding) {
            const down = Math.sign(on.slope())
            this.face = down
            this.vx += clamp(down * max - this.vx, -260 * dt, 260 * dt)
            if (Math.random() < 14 * dt) this.dust(this.x - down * 6, this.y - 1, 1)
        } else if (flying) {
            // with the umbrella he goes where he likes, but faster with the wind
            this.vx += clamp(this.dir * max + wind * 35 - this.vx, -330 * dt, 330 * dt)
        } else if (wind && !this.dir) {
            // it slides him along if he doesn't push back
            this.vx += clamp(wind * (on ? 32 : 60) - this.vx, -300 * dt, 300 * dt)
        } else if (this.dir && this.vx * this.dir < max) this.vx += this.dir * push * dt
        else this.vx -= Math.sign(this.vx) * Math.min(this.dir ? speed - max : speed, grip * dt)
        if (on && on.snow == Snow.Ice && !sure) this.vx += (on.y1 - on.y0) / on.w * 225 * dt

        if (this.wantJump > 0 && (this.ledge > 0 || this.airJump)) {
            if (this.ledge <= 0) this.airJump = false
            this.vy = -JUMP
            this.on = null
            this.ledge = 0
            this.wantJump = 0
            this.rising = true
            this.play(Sound.Jump)
        }
        if (this.rising && !this.holdJump && this.vy < -CUT_JUMP) { this.vy = -CUT_JUMP; this.rising = false }

        const oldX = this.x
        const oldY = this.y
        this.vy += GRAVITY * dt
        if (this.vy > 0) this.rising = false
        this.float(dt, wind)
        this.x += this.vx * dt
        this.y += this.vy * dt

        // The blizzard shoves him along, even off a roof. It only gets him when a
        // chimney holds him in place.
        this.trapped = false
        if (this.x < this.storm + SHOVE) {
            this.x = this.storm + SHOVE
            this.vx = Math.max(this.vx, this.stormPace(m))
            this.once("THE BLIZZARD PUSHES!")
        }

        // Bump into walls and chimneys, then find the highest thing under his boots.
        let floor: Roof = null
        let floorY = 1000
        let hot = false
        for (const r of this.roofs) {
            if (this.x + 4 > r.x && this.x < r.x + 6 && this.y > r.y0 + r.sink + 5) {
                this.x = r.x - 4
                this.vx = Math.min(0, this.vx)
            }
            if (this.quest && this.x - 4 < r.end() && this.x > r.end() - 6 && this.y > r.y1 + r.sink + 5) {
                this.x = r.end() + 4
                this.vx = Math.max(0, this.vx)
            }
            for (const c of r.chimneys) {
                const top = c.y + r.sink
                if (c.fiery && c.x > this.x && c.x < this.x + 80) this.once("FIRE! DO NOT LAND ON IT")
                if (Math.abs(this.x - c.x) >= 9 || this.y > r.top(c.x) + 8) continue
                if (oldY <= top + 3) {
                    if (this.vy >= 0 && this.y >= top && top < floorY) { floor = r; floorY = top; hot = this.burning(c) }
                } else {
                    const fromLeft = oldX < c.x
                    if (fromLeft) this.trapped = true
                    this.x = c.x + (fromLeft ? -9 : 9)
                    if (fromLeft == this.vx > 0) this.vx = 0
                }
            }
            if (this.x + 3 > r.x && this.x - 3 < r.end() && this.vy >= 0) {
                const top = r.top(this.x)
                const oldTop = r.top(oldX)
                const follow = on == r && oldY >= oldTop - 1     // stay on a downhill roof
                if (oldY <= oldTop + 5 && (this.y >= top || follow) && top < floorY) { floor = r; floorY = top }
            }
        }
        if (floor) {
            if (!on && this.vy > 120) this.play(Sound.Land)
            if (!on && this.vy > 50) for (let i = 0; i < 4; i++) this.dust(this.x, floorY, 1)
            this.y = floorY
            this.vy = 0
            if (hot) {
                this.play(Sound.Burn)
                for (let i = 0; i < 12; i++) this.dust(this.x, floorY, i % 2 ? 5 : 14)
                this.burn()
            }
            this.ledge = 0.1
            this.hat = false
            this.hatLeft = HAT_TIME
            this.airJump = rushing || sure
            this.rising = false
            if (floor.snow == Snow.Loose && floor.timer < 0) {
                floor.timer = floor.w / runSpeed(m) * 0.95 + 0.45
                this.once("LOOSE SNOW! KEEP RUNNING")
                this.play(Sound.Rumble)
            }
        }
        this.on = floor
        this.stride += Math.abs(this.vx) * dt
    }

    protected burn() {
        if (this.shrink() || this.ringBell()) this.vy = -JUMP
        else this.ending = "BURNED!"
    }

    protected moveRoofs(dt: number) {
        for (const r of this.roofs) {
            if (r.timer < 0) continue
            r.timer = Math.max(0, r.timer - dt)
            if (r.timer == 0) {
                r.sinkSpeed += 225 * dt
                r.sink += r.sinkSpeed * dt
            }
        }
    }

    // Returns false once the present has landed somewhere.
    protected moveGift(g: Gift, dt: number): boolean {
        const oldY = g.y
        g.vy += 375 * dt
        g.x += g.vx * dt
        g.y += g.vy * dt
        for (const o of this.owners) if (o.out > 0.5 && !o.happy && Math.abs(g.x - o.x) < 8 && g.y > o.feet() - OWNER_TALL && g.y < o.feet()) {
            // nobody stays angry with a present
            o.happy = true
            o.angry = false
            this.eat(2)
            this.play(Sound.Deliver)
            this.tell("MERRY CHRISTMAS!")
            // and he leaves some milk to say thanks
            this.treats.push(new Treat(o.x, o.home.top(o.x) - 14, Food.Milk))
            for (let i = 0; i < 8; i++) this.dust(o.x, o.feet() - 14, i % 2 ? 5 : 2)
            return false
        }
        for (const r of this.roofs) {
            for (const c of r.chimneys) {
                const top = c.y + r.sink
                if (Math.abs(g.x - c.x) > 7 || oldY > top + 1 || g.y < top) continue
                if (this.burning(c)) {
                    for (let i = 0; i < 6; i++) this.dust(c.x, top, 12)
                    this.tell("FIRE! WAIT TO DROP")
                    this.play(Sound.Miss)
                } else if (this.quest && c.delivered) {
                    this.tell("THEY HAVE THEIRS!")
                } else {
                    c.delivered = true
                    this.delivered++
                    this.eat(3)
                    for (let i = 0; i < 8; i++) this.dust(c.x, top, i % 2 ? 5 : 2)
                    this.play(Sound.Deliver)
                }
                return false
            }
            if (g.x > r.x && g.x < r.end() && g.y >= r.top(g.x) && oldY < r.top(g.x) + 8) {
                for (let i = 0; i < 3; i++) this.dust(g.x, g.y, 7)
                return false
            }
        }
        return g.y < 150
    }

    protected keepTreat(t: Treat): boolean {
        if (Math.abs(t.x - this.x) < 8 + this.extra() && t.y > this.y - this.tall() - 4 && t.y < this.y + 4) {
            this.gobble(t.food)
            this.play(Sound.Eat)
            return false
        }
        return t.x > this.storm - 20
    }

    gobble(food: Food) {
        if (food == Food.Umbrella) this.openUmbrella()
        else if (food == Food.Chocolate) this.growBig()
        else this.eat(food == Food.Milk ? FULL : 1)
    }

    protected eat(n: number) {
        if (this.rush > 0) return
        const before = this.cookies
        this.cookies = Math.min(FULL, before + n)
        if (before < FULL && this.cookies == FULL) this.tell("RUSH READY! PRESS DOWN")
    }

    once(message: string) {
        if (this.told.indexOf(message) >= 0) return
        this.told.push(message)
        this.tell(message)
    }
    tell(message: string) { if (this.say) this.say(message) }
    play(s: Sound) { if (this.sound) this.sound(s) }
    dust(x: number, y: number, color: number) { if (this.puff) this.puff(x, y, color) }
}
