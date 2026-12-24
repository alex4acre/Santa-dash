// The campaign: no blizzard, so Santa can go back and forth. He has to deliver
// enough presents and reach the flag before his milk runs out.
// quest.ts adds to the rules in run.ts, and the houses are in levels.ts.

const MILK = [6, 4, 3]          // hits Santa can take on easy, normal and hard
const CO_OP_MILK = 2            // extra glasses for two Santas, who share them
const THROW_WAIT = [3, 2.3, 1.7]    // seconds between candy canes
const QUEST_SPEED = 76
const SPACING = 62              // between things on a roof
const FUEL = 9                  // seconds of flying on a full tank of carrots
const DAZE = 0.6
const SAFE = 1.8                // seconds after a hit when nothing else can hit him
const SKY_TOP = 30              // the highest and lowest the sleigh can fly
const SKY_LOW = 52

const HAT_SPEED = 190
const HAT_OUT = 0.36            // seconds until the hat turns around
const NUT_SPEED = 78
const RAT_SPEED = 42
const FLEE_SPEED = 150          // Scrooge, running away
const BAG = 3                   // the kind of junk that is a money bag
const COAL = 4
const CHARGE = [105, 125, 145]  // how fast the Rat King charges

// Everybody who is after Santa. Jumping on one takes 2 health, a present 2 and the hat 1.
// Scrooge comes twice: as a Miser he runs away, and at the end he has to fight.
enum Kind { Grump, BigGrump, Nutcracker, Rat, RatKing, Miser, Scrooge, GiantNutcracker, RobotSanta }
const HEALTH = [1, 6, 4, 1, 10, 99, 6, 4, 10]
const TALL = [13, 26, 18, 7, 27, 18, 18, 26, 27]
const WIDE = [8, 14, 7, 7, 15, 7, 7, 9, 13]      // from the middle to the side
enum Mood { Walk, Ready, Charge, Tired }

class Foe {
    vy = 0
    face = -1
    throwing = 1.2              // seconds until the next candy cane or nut
    hop = 2
    hurt = 0                    // blinks for a moment after a bump
    health: number
    y: number
    big: boolean                // a boss, who has to be beaten to finish
    mood = Mood.Walk            // only for the Rat King and Scrooge
    fleeing = false
    called = false              // Robot Santa has called for help
    bags = 3                    // money bags left before Scrooge has to rest
    clock = 1.5                 // seconds until his mood changes
    constructor(public x: number, public home: Roof, public kind: Kind) {
        this.y = home.top(x)
        this.health = HEALTH[kind]
        this.big = kind == Kind.BigGrump || kind == Kind.RatKing || kind == Kind.Scrooge || kind == Kind.RobotSanta
    }
    height() { return TALL[this.kind] }
    reach() { return WIDE[this.kind] }
}

// Santa's hat, thrown like a boomerang
class FlyingHat {
    age = 0
    constructor(public x: number, public y: number, public face: number) { }
}

// A candy cane flies out, slows down and comes back, like a boomerang.
class Cane {
    age = 0
    // A nut has a roof to bounce along.
    constructor(public x: number, public y: number, public vx: number, public pull: number, public roof: Roof = null) { }
}

class Goose {
    age = 0
    constructor(public x: number, public y: number, public vx: number) { }
}

class Tangle { constructor(public x: number, public y: number) { } }

class Quest extends Run {
    milk = 0
    maxMilk = 0
    mate: Quest = null          // the other Santa in co-op
    second = false              // this is player 2
    dazed = 0
    fuel = 0
    won = false
    foes: Foe[] = []
    thrown: FlyingHat = null
    canes: Cane[] = []
    geese: Goose[] = []
    tangles: Tangle[] = []
    caught: Tangle = null       // the lights he is stuck in
    pulls = 0                   // how many more times to tap A
    goal = 0                    // x of the flag
    chimneyCount = 0

    private view = 0
    private firm: Roof = null   // the last roof he stood on, to come back to
    private stable: Sleigh = null   // where the sleigh waits
    private stableTimer = 0
    private gooseTimer = 0
    private nag = 0

    // Two Santas can play a level together. The first one also runs the world: the
    // grumps, the wind and the camera. leader is only given for the second one.
    constructor(public level: Level, hard = 1, public coop = false, leader: Quest = null) {
        super(false, true, false, hard)
        this.storm = -9999
        if (leader) {
            this.mate = leader
            this.second = true
            this.share(leader)
        } else {
            this.maxMilk = MILK[hard] + (coop ? CO_OP_MILK : 0)
            this.milk = this.maxMilk
            this.build()
        }
        this.firm = this.roofs[0]
        this.x = leader ? 32 : 14
        this.y = this.roofs[0].top(this.x)
        if (coop && !leader) this.mate = new Quest(level, hard, true, this)
    }

    santas(): Quest[] { return this.mate ? [this, this.mate] : [this] }

    crew(): Run[] { return this.santas() }
    pass(to: Run) { (to as Quest).share(this) }
    protected dropAll() {
        this.dazed = 0
        this.caught = null
        this.thrown = null
        this.bareHead = false
        this.hat = false
    }

    // Copies everything two Santas have in common.
    private share(o: Quest) {
        this.roofs = o.roofs
        this.treats = o.treats
        this.foes = o.foes
        this.canes = o.canes
        this.owners = o.owners
        this.junk = o.junk
        this.geese = o.geese
        this.tangles = o.tangles
        this.gusts = o.gusts
        this.gustTimer = o.gustTimer
        this.sleigh = o.sleigh
        this.stableTimer = o.stableTimer
        this.gooseTimer = o.gooseTimer
        this.fuel = o.fuel
        this.nag = o.nag
        this.milk = o.milk
        this.maxMilk = o.maxMilk
        this.cookies = o.cookies
        this.delivered = o.delivered
        this.goal = o.goal
        this.view = o.view
        this.time = o.time
        this.ending = o.ending
        this.won = o.won
        this.told = o.told
        this.say = o.say
        this.sound = o.sound
        this.puff = o.puff
    }

    camera() { return this.house ? this.house.view : this.view }
    topSpeed(m: number) { return QUEST_SPEED }
    need() { return this.level.need }
    boss() { return this.foes.some(g => g.big) }

    private build() {
        let x = 0
        let y = 85
        const plans = this.level.roofs
        for (let i = 0; i < plans.length; i++) {
            let things = ""
            let snow = Snow.Packed
            let tilt = 0
            for (let k = 0; k < plans[i].length; k++) {
                const c = plans[i].charAt(k)
                if (c == "~") snow = Snow.Ice
                else if (c == "+") tilt = -1
                else if (c == "-") tilt = 1
                else if (c == "^") y -= 12
                else if (c == "v") y += 12
                else things += c
            }
            y = clamp(y, 70, 98)
            const w = SPACING * (things.length + 1)
            const drop = tilt * Math.min(24, w * 0.12)
            y = clamp(y, 70 - Math.min(0, drop), 98 - Math.max(0, drop))
            const r = new Roof(x, w, y, y + drop, snow)
            y += drop
            r.color = [6, 4, 11, 14][i % 4]
            this.roofs.push(r)
            for (let k = 0; k < things.length; k++) this.place(things.charAt(k), r, x + SPACING * (k + 1))
            this.goal = r.end() - 24
            x = r.end() + 30
        }
        this.joinHouses()
    }

    // About half of the chimneys are the ends of houses: down one, and up another that
    // is two roofs or more ahead. They work both ways.
    private joinHouses() {
        const all: Chimney[] = []
        const row: number[] = []
        for (let i = 0; i < this.roofs.length; i++) for (const c of this.roofs[i].chimneys) {
            all.push(c)
            row.push(i)
        }
        let rest = 1
        let dog = false
        for (let i = 0; i < all.length; i++) {
            const a = all[i]
            if (a.way || a.fiery) continue
            if (a.inside == Indoors.No && rest-- > 0) continue
            for (let k = i + 1; k < all.length && !a.way; k++) {
                const b = all[k]
                if (b.way || b.fiery || b.inside != Indoors.No || row[k] < row[i] + 2) continue
                if (a.inside == Indoors.No) {
                    a.inside = dog ? Indoors.Dog : Indoors.Cozy
                    dog = !dog
                }
                b.inside = a.inside
                a.way = b
                b.way = a
                rest = 1
            }
            if (!a.way) a.inside = Indoors.No
        }
    }

    private place(c: string, r: Roof, x: number) {
        const y = r.top(x)
        if (c == "c" || c == "f" || c == "h" || c == "p") {
            const made = new Chimney(x, y - 10, c == "f", (x * 0.013) % 2)
            if (c == "h") made.inside = Indoors.Cozy
            else if (c == "p") made.inside = Indoors.Dog
            r.chimneys.push(made)
            this.chimneyCount++
        }
        else if (c == "d") r.drifts.push(x)
        else if (c == "g") this.foes.push(new Foe(x, r, Kind.Grump))
        else if (c == "o") this.owners.push(new Homeowner(x, r))
        else if (c == "b") this.foes.push(new Foe(x, r, Kind.BigGrump))
        else if (c == "n") this.foes.push(new Foe(x, r, Kind.Nutcracker))
        else if (c == "r") this.foes.push(new Foe(x, r, Kind.Rat))
        else if (c == "x") this.foes.push(new Foe(x, r, Kind.Miser))
        else if (c == "X") this.foes.push(new Foe(x, r, Kind.Scrooge))
        else if (c == "M") this.treats.push(new Treat(x, y - 14, Food.Chocolate))
        else if (c == "N") this.foes.push(new Foe(x, r, Kind.GiantNutcracker))
        else if (c == "Z") this.foes.push(new Foe(x, r, Kind.RobotSanta))
        else if (c == "R") this.foes.push(new Foe(x, r, Kind.RatKing))
        else if (c == "l") this.tangles.push(new Tangle(x, y))
        else if (c == "m") this.treats.push(new Treat(x, y - 14, Food.Milk))
        else if (c == "u") this.treats.push(new Treat(x, y - 14, Food.Umbrella))
        else if (c == "k") for (let i = -1; i < 2; i++) this.treats.push(new Treat(x + i * 12, y - (i ? 20 : 25), Food.Cookie))
        else if (c == "s") {
            this.stable = new Sleigh(x, y - 23)
            this.sleigh = new Sleigh(x, y - 23)
        }
    }

    // ------------------------------------------------------------ buttons
    jump() {
        if (this.dazed > 0) return
        if (!this.caught) {
            super.jump()
            return
        }
        this.pulls--
        this.play(Sound.Drop)
        this.dust(this.x, this.y - 6, this.pulls % 2 ? 5 : 7)
        if (this.pulls > 0) return
        const free = this.caught
        this.tangles = this.tangles.filter(t => t != free)
        this.caught = null
        this.tellMate()
    }

    startRush() {
        super.startRush()
        this.tellMate()
    }

    // Buttons work between ticks, so what they change has to reach the other Santa
    // before the first one shares the world again.
    private tellMate() {
        if (!this.mate) return
        this.mate.tangles = this.tangles
        this.mate.cookies = this.cookies
    }

    drop() { if (this.dazed <= 0) super.drop() }

    // ------------------------------------------------------------ one tick
    step(dt: number) {
        if (this.ending) return
        this.time += dt
        // too dizzy for a chimney, or stuck
        for (const s of this.santas()) if (s.dazed > 0 || s.caught) s.climb = 0
        if (this.indoors(dt)) return
        this.nag -= dt
        if (this.level.windy) this.blow(dt, 0)
        this.moveOwners(dt, this.santas())
        this.moveSleigh(dt)
        this.bringSleighBack(dt)

        this.act(dt)
        if (this.mate) {
            this.mate.share(this)
            this.mate.act(dt)
            this.share(this.mate)
        }
        if (this.ending) return

        for (const g of this.foes) this.moveFoe(g, dt)
        this.foes = this.foes.filter(g => g.health > 0)
        for (const c of this.canes) {
            c.age += dt
            c.vx += c.pull * dt
            c.x += c.vx * dt
            if (c.roof) c.y = c.roof.top(c.x) - 3 - Math.abs(Math.sin(c.age * 7)) * 5
        }
        this.canes = this.canes.filter(c => c.age < 2 && (!c.roof || c.x > c.roof.x && c.x < c.roof.end()))
        this.moveGeese(dt)

        // look a little ahead of one Santa, or between two
        const middle = this.mate ? (this.x + this.mate.x) / 2 : this.x + this.face * 22
        const ahead = clamp(middle - 80, 0, this.roofs[this.roofs.length - 1].end() - 160)
        this.view += (ahead - this.view) * Math.min(1, (this.mate ? 8 : 4) * dt)
    }

    // One tick of this Santa only
    private act(dt: number) {
        if (this.ending) return
        this.wait -= dt
        this.ledge -= dt
        this.wantJump -= dt
        this.safe -= dt
        this.dazed -= dt
        this.rush = Math.max(0, this.rush - dt)
        if (this.dazed > 0 || this.caught) {
            this.dir = 0
            this.climb = 0
        }

        this.board(dt, 0)
        if (this.riding()) this.ride(dt, 0)
        else {
            if (this.caught) this.vx = 0
            this.moveSanta(dt, 0)
        }
        this.x = clamp(this.x, 6, this.roofs[this.roofs.length - 1].end() - 6)
        // two Santas have to stay on one screen
        if (this.mate) this.x = clamp(this.x, this.view + 6, this.view + 154)
        if (this.on) this.firm = this.on

        this.gifts = this.gifts.filter(g => this.moveGift(g, dt) && !this.bonk(g))
        this.treats = this.treats.filter(t => this.keepTreat(t))
        this.checkTangles()
        this.moveHat(dt)
        for (const g of this.foes) this.touchFoe(g)
        this.canes = this.canes.filter(c => !this.touchCane(c))
        this.meetOwners()
        if (this.y > 140) this.climbBack()
        this.checkFlag()
    }

    // ------------------------------------------------------------ getting hurt
    protected hurt(fromX: number) {
        if (this.safe > 0 || this.ending) return
        this.safe = SAFE
        if (this.shrink() || this.ringBell()) return
        this.milk--
        this.play(Sound.Hurt)
        for (let i = 0; i < 6; i++) this.dust(this.x, this.y - 8, 1)
        if (this.milk <= 0) {
            this.ending = "OUT OF MILK!"
            return
        }
        this.dazed = DAZE
        this.hat = false
        this.holdJump = false
        this.on = null
        this.ledge = 0
        this.wantJump = 0
        this.vx = this.x < fromX ? -45 : 45
        this.vy = -70
    }

    protected hitByJunk(fromX: number) { this.hurt(fromX) }

    protected burn() {
        this.hurt(this.x + this.face)
        this.vy = -130          // hop off, ouch
    }

    leaveHouse(caught: boolean, far: boolean) {
        super.leaveHouse(caught, far)
        for (const s of this.santas()) {
            s.safe = 1
            for (const r of this.roofs) if (s.x > r.x && s.x < r.end()) s.firm = r
        }
        this.view = clamp(this.x - 58, 0, this.roofs[this.roofs.length - 1].end() - 160)
        if (this.mate) this.pass(this.mate)
    }

    // He fell between the houses: back to the last roof, one glass poorer.
    private climbBack() {
        let r = this.firm
        // in co-op his roof may be off the screen by now, so take one that isn't
        const seen = (o: Roof) => o.end() - 16 > this.view + 8 && o.x + 16 < this.view + 152
        if (this.mate && !seen(r)) for (const o of this.roofs) if (seen(o)) r = o
        this.safe = 0
        this.hurt(this.x)
        if (this.mate) this.x = clamp(this.x, this.view + 8, this.view + 152)
        this.x = clamp(this.x, r.x + 16, r.end() - 16)
        this.y = r.top(this.x)
        this.vx = 0
        this.vy = 0
        this.dazed = 0
        this.tell("WATCH YOUR STEP!")
    }

    private checkTangles() {
        if (this.caught || this.riding() || this.safe > 0) return
        for (const t of this.tangles) if (Math.abs(t.x - this.x) < 5 && this.y > t.y - 7) {
            this.caught = t
            this.pulls = 4
            this.vx = 0
            this.wantJump = 0
            this.x = t.x
            this.tell("TANGLED! TAP A")
            return
        }
    }

    // ------------------------------------------------------------ the hat
    pressUp() {
        if (this.thrown || this.hat || this.dazed > 0 || this.caught || this.house || this.riding()) return
        this.thrown = new FlyingHat(this.x + this.face * 6, this.y - 9, this.face)
        this.bareHead = true
        this.play(Sound.Throw)
    }

    private moveHat(dt: number) {
        const h = this.thrown
        if (!h) return
        h.age += dt
        const dx = this.x - h.x
        const dy = this.y - 12 - h.y
        if (h.age < HAT_OUT) h.x += h.face * HAT_SPEED * dt
        else {
            // back to Santa, faster and faster, so he always catches it
            const far = Math.max(1, Math.sqrt(dx * dx + dy * dy))
            const go = HAT_SPEED * (0.7 + h.age) * dt
            if (far < go + 7) {
                this.thrown = null
                this.bareHead = false
                this.play(Sound.Catch)
                return
            }
            h.x += dx / far * go
            h.y += dy / far * go
        }
        for (const g of this.foes) {
            if (g.health <= 0 || g.hurt > 0 || Math.abs(g.x - h.x) > g.reach() + 4) continue
            if (h.y < g.y - g.height() - 4 || h.y > g.y + 3) continue
            this.strike(g, 1)
            h.age = Math.max(h.age, HAT_OUT)
        }
        for (const o of this.owners) {
            if (!o.angry || o.out < 0.6 || Math.abs(o.x - h.x) > 10 || h.y < o.feet() - OWNER_TALL - 4 || h.y > o.feet()) continue
            this.sendDown(o)
            h.age = Math.max(h.age, HAT_OUT)
        }
        this.junk = this.junk.filter(j => Math.abs(j.x - h.x) > 9 || Math.abs(j.y - h.y) > 9)
        // it knocks candy canes and nuts away
        this.canes = this.canes.filter(c => {
            if (Math.abs(c.x - h.x) > 8 || Math.abs(c.y - h.y) > 8) return true
            for (let i = 0; i < 4; i++) this.dust(c.x, c.y, i % 2 ? 2 : 1)
            return false
        })
    }

    // ------------------------------------------------------------ grumps, nutcrackers and rats
    private moveFoe(g: Foe, dt: number) {
        // he goes for whoever is closest
        let target: Quest = this
        for (const s of this.santas()) if (Math.abs(s.x - g.x) < Math.abs(target.x - g.x)) target = s
        const dx = target.x - g.x
        const near = Math.abs(dx) < (g.kind >= Kind.RatKing ? 125 : 95) && Math.abs(target.y - g.y) < 45
        g.hurt -= dt
        if (g.fleeing) {
            this.flee(g, dt)
            return
        }
        if (g.kind == Kind.Rat) this.moveRat(g, dt)
        else if (near) {
            if (g.kind == Kind.RatKing) this.moveKing(g, dx, dt)
            else if (g.kind == Kind.RobotSanta) this.moveRobot(g, target, dt)
            else if (g.kind == Kind.Miser) this.moveMiser(g, target, dt)
            else if (g.kind == Kind.Scrooge) this.moveScrooge(g, target, dt)
            else {
                g.face = dx < 0 ? -1 : 1
                this.moveThrower(g, dt)
            }
        }
        const ground = g.home.top(g.x)
        g.vy += GRAVITY * dt
        g.y = Math.min(ground, g.y + g.vy * dt)
        if (g.y >= ground) g.vy = 0
    }

    private walk(g: Foe, speed: number, dt: number) {
        const side = g.reach() + 2
        g.x = clamp(g.x + g.face * speed * dt, g.home.x + side, g.home.end() - side)
    }

    private moveThrower(g: Foe, dt: number) {
        const machine = g.kind == Kind.GiantNutcracker
        const nuts = machine || g.kind == Kind.Nutcracker
        this.once(g.big ? "BUMP HIS HEAD 3 TIMES!" : machine ? "GIANT NUTCRACKER MACHINE!" : nuts ? "BUMP NUTCRACKERS TWICE" : "A GRUMP! JUMP ON HIM")
        g.throwing -= dt
        if (g.throwing <= 0 && g.hurt <= 0) {
            g.throwing = THROW_WAIT[this.hard] * (g.big ? 0.74 : 1)
            this.play(nuts ? Sound.Crack : Sound.Throw)
            if (nuts) this.canes.push(new Cane(g.x + g.face * (g.reach() - 1), g.y - 6, g.face * NUT_SPEED, 0, g.home))
            else this.canes.push(new Cane(g.x, g.y - 8, g.face * 105, -g.face * 105))
        }
        // nutcrackers march, but stand still to crack a nut
        if (nuts && g.throwing > 0.5) this.walk(g, 13, dt)
        if (!g.big) return
        this.walk(g, 24, dt)
        g.hop -= dt
        if (g.hop <= 0 && g.y >= g.home.top(g.x)) {
            g.hop = 2.4
            g.vy = -120
        }
    }

    // Little rats run up and down their roof.
    private moveRat(g: Foe, dt: number) {
        const was = g.x
        this.walk(g, RAT_SPEED, dt)
        if (g.x == was) g.face = -g.face
    }

    // The Rat King walks, shakes with anger, charges, and then has to catch his breath.
    private moveKing(g: Foe, dx: number, dt: number) {
        this.once("BUMP THE RAT KING 5 TIMES")
        g.clock -= dt
        if (g.mood == Mood.Walk) {
            if (Math.abs(dx) > 4) g.face = dx < 0 ? -1 : 1
            this.walk(g, 26, dt)
        } else if (g.mood == Mood.Charge) this.walk(g, CHARGE[this.hard], dt)
        if (g.clock > 0) return
        g.mood = (g.mood + 1) % 4
        g.clock = [1.6, 0.7, 1, 1.3][g.mood]
        if (g.mood == Mood.Ready) {
            g.face = dx < 0 ? -1 : 1
            this.play(Sound.Rumble)
        } else if (g.mood == Mood.Walk && this.foes.filter(f => f.kind == Kind.Rat && f.home == g.home).length < 2) {
            // he calls a little rat out from behind him
            const rat = new Foe(g.x, g.home, Kind.Rat)
            rat.face = -g.face
            rat.hurt = 0.8
            this.foes.push(rat)
        }
    }

    // ------------------------------------------------------------ Robot Santa
    // He throws coal from behind his army. When the army is gone he overheats: steam
    // comes out of his ears, his head spins, he charges, and then he has to cool down.
    private moveRobot(g: Foe, target: Quest, dt: number) {
        const dx = target.x - g.x
        this.once("ROBOT SANTA AND HIS ARMY!")
        const army = this.foes.some(f => f.kind == Kind.GiantNutcracker && f.home == g.home)
        if (g.mood == Mood.Walk) {
            if (Math.abs(dx) > 4) g.face = dx < 0 ? -1 : 1
            g.throwing -= dt
            if (g.throwing <= 0) {
                g.throwing = THROW_WAIT[this.hard]
                const aim = clamp((dx + target.vx * 0.5 + between(-28, 28)) / 0.85, -135, 135)
                this.junk.push(new Junk(g.x + g.face * 12, g.y - 20, aim, COAL))
                this.play(Sound.Throw)
            }
            if (army) return
            this.walk(g, 24, dt)
        } else if (g.mood == Mood.Charge) this.walk(g, CHARGE[this.hard] * 0.9, dt)
        g.clock -= dt
        if (g.clock > 0) return
        g.mood = (g.mood + 1) % 4
        g.clock = [1.8, 0.9, 1.1, 1.8][g.mood]
        if (g.mood == Mood.Ready) {
            g.face = dx < 0 ? -1 : 1
            this.play(Sound.Steam)
        } else if (g.mood == Mood.Walk && !g.called && g.health <= HEALTH[g.kind] / 2) {
            // one more machine drops out of the sky, away from Santa
            g.called = true
            const far = target.x < (g.home.x + g.home.end()) / 2 ? g.home.end() - 40 : g.home.x + 40
            const help = new Foe(far, g.home, Kind.GiantNutcracker)
            help.y = -20
            this.foes.push(help)
            this.tell("HE CALLED ANOTHER ONE!")
        }
    }

    // ------------------------------------------------------------ Scrooge
    // A money bag, high and slow, to where Santa is or a bit past him
    private throwBag(g: Foe, target: Quest, past: number) {
        const aim = clamp((target.x - g.x + target.vx * 0.5 + past) / 0.85, -135, 135)
        this.junk.push(new Junk(g.x + g.face * 5, g.y - 14, aim, BAG))
        this.play(Sound.Throw)
    }

    private moveMiser(g: Foe, target: Quest, dt: number) {
        const dx = target.x - g.x
        g.face = dx < 0 ? -1 : 1
        this.once("IT'S SCROOGE!")
        if (Math.abs(dx) < 50) {
            this.scare(g)
            return
        }
        g.throwing -= dt
        if (g.throwing > 0) return
        g.throwing = THROW_WAIT[this.hard] * 0.9
        this.throwBag(g, target, between(-15, 15))
    }

    private scare(g: Foe) {
        if (g.fleeing) return
        g.fleeing = true
        g.face = 1
        g.vy = -150
        this.tell("BAH! HUMBUG!")
        this.play(Sound.Hey)
    }

    // He hops from roof to roof until he is off the screen.
    private flee(g: Foe, dt: number) {
        g.x += FLEE_SPEED * dt
        g.vy += GRAVITY * dt
        g.y += g.vy * dt
        let ground = g.home.top(g.x)
        for (const r of this.roofs) if (g.x > r.x && g.x < r.end()) {
            g.home = r
            ground = r.top(g.x)
        }
        if (g.y > ground && g.vy > 0) {
            g.y = ground
            g.vy = -150
        }
        if (g.x > this.view + 190) g.health = 0
    }

    // His last stand. He backs away and throws. Cornered, he jumps over Santa. When he
    // is out of money bags he stops to count his money.
    private moveScrooge(g: Foe, target: Quest, dt: number) {
        const dx = target.x - g.x
        this.once("SCROOGE'S LAST STAND!")
        g.clock -= dt
        if (g.mood == Mood.Charge) {
            this.walk(g, 175, dt)
            if (g.clock <= 0) g.mood = Mood.Walk
            return
        }
        g.face = dx < 0 ? -1 : 1
        if (g.mood == Mood.Tired) {
            if (g.clock > 0) return
            g.mood = Mood.Walk
            g.bags = 3
            g.throwing = 0.6
            return
        }
        const was = g.x
        if (Math.abs(dx) < 75) this.walk(g, -36, dt)
        if (g.x == was && Math.abs(dx) < 45) {
            this.leap(g)
            return
        }
        g.throwing -= dt
        if (g.throwing > 0) return
        g.throwing = THROW_WAIT[this.hard] * 0.7
        this.throwBag(g, target, between(-32, 32))
        // with less than half his health left he throws two at a time
        if (g.health <= HEALTH[g.kind] / 2) this.throwBag(g, target, target.x > g.x ? 55 : -55)
        g.bags--
        if (g.bags > 0) return
        g.mood = Mood.Tired
        g.clock = 3
        this.once("HE'S COUNTING! GET HIM!")
    }

    // Over to the far side of the roof
    private leap(g: Foe) {
        g.face = g.x < (g.home.x + g.home.end()) / 2 ? 1 : -1
        g.mood = Mood.Charge
        g.clock = 0.85
        g.vy = -200
        this.play(Sound.Jump)
    }

    private touchFoe(g: Foe) {
        if (g.health <= 0) return
        const dx = this.x - g.x
        const top = g.y - g.height()
        if (this.riding() || Math.abs(dx) > g.reach() + this.extra() || this.y < top || this.y - 14 > g.y) return
        if (this.vy > 20 && this.y < top + 9) {
            this.vy = -140
            this.on = null
            this.ledge = 0
            this.strike(g, this.giant() ? 4 : 2)
        } else if (g.hurt <= 0 && !g.fleeing && g.kind != Kind.Miser && g.kind != Kind.Scrooge) this.hurt(g.x)      // Scrooge never touches anybody
    }

    private strike(g: Foe, damage: number) {
        if (g.hurt > 0) return
        if (g.kind == Kind.Miser) {
            // he gets away, but he drops his cookies
            g.hurt = 0.9
            this.play(Sound.Stomp)
            for (let i = -1; i < 2; i++) this.treats.push(new Treat(clamp(g.x + i * 12, g.home.x + 8, g.home.end() - 8), g.home.top(g.x) - 16, Food.Cookie))
            this.scare(g)
            return
        }
        g.health -= damage
        g.hurt = 0.9
        this.play(Sound.Stomp)
        const color = [7, 7, 2, 10, 10, 5, 5, 2, 14][g.kind]
        for (let i = 0; i < 8; i++) this.dust(g.x, g.y - 8, i % 2 ? color : 1)
        if (g.health > 0) {
            if (g.big && g.kind != Kind.BigGrump) {
                // halfway through he drops some milk
                const half = HEALTH[g.kind] / 2
                if (g.health <= half && g.health + damage > half)
                    this.treats.push(new Treat(g.home.x + g.home.w / 2, g.home.top(g.home.x + g.home.w / 2) - 14, Food.Milk))
                if (g.kind == Kind.Scrooge) {
                    this.leap(g)
                    return
                }
                if (g.kind == Kind.RobotSanta) {
                    // that made him overheat
                    g.mood = Mood.Ready
                    g.clock = 0.9
                    this.play(Sound.Steam)
                    return
                }
                // he bolts for the far side of the roof, out from under Santa
                g.face = g.x < (g.home.x + g.home.end()) / 2 ? 1 : -1
                g.mood = Mood.Charge
                g.clock = 1.1
            }
            return
        }
        this.eat(2)
        if (g.kind == Kind.BigGrump) this.tell("BIG GRUMP IS BEATEN!")
        else if (g.kind == Kind.RobotSanta) {
            this.tell("ROBOT SANTA IS SCRAP!")
            this.play(Sound.Burn)
            for (let i = 0; i < 24; i++) this.dust(g.x + between(-12, 12), g.y - between(4, 28), [2, 5, 14, 10][i % 4])
            for (const f of this.foes) if (f.kind == Kind.GiantNutcracker) f.health = 0      // no more orders
        } else if (g.kind == Kind.Scrooge) {
            this.tell("BLESS US, EVERY ONE!")
            this.play(Sound.Magic)
        } else if (g.kind == Kind.RatKing) {
            this.tell("THE RAT KING IS BEATEN!")
            for (const f of this.foes) if (f.kind == Kind.Rat) f.health = 0      // the rest run away
        }
    }

    // A present on the head works too.
    private bonk(gift: Gift): boolean {
        for (const g of this.foes)
            if (Math.abs(gift.x - g.x) < g.reach() && gift.y > g.y - g.height() && gift.y < g.y + 3) {
                this.strike(g, 2)
                return true
            }
        return false
    }

    private touchCane(c: Cane): boolean {
        if (this.riding() || this.safe > 0) return false
        if (Math.abs(c.x - this.x) >= 7 + this.extra() || c.y <= this.y - this.tall() || c.y >= this.y + 2) return false
        this.hurt(c.x)
        return true
    }

    // ------------------------------------------------------------ flying
    protected takeOff(m: number) {
        this.fuel = FUEL
        this.gooseTimer = 2.5
        for (const s of this.santas()) {
            // the other Santa comes along, wherever he is
            s.caught = null
            s.on = null
            s.hat = false
            s.sliding = false
            s.dazed = 0
        }
        if (this.mate) this.tell(this.second ? "P2 DRIVES! P1 DROPS" : "P1 DRIVES! P2 DROPS")
        else this.tell("FLY! GRAB CARROTS")
        const end = this.roofs[this.roofs.length - 1].end()
        for (let x = this.x + 130, i = 0; x < end - 40; x += 150, i++)
            this.treats.push(new Treat(x, [32, 44, 38][i % 3], Food.Carrot))
    }

    protected ride(dt: number, m: number) {
        const s = this.sleigh
        if (s.pilot != this) {
            // Whoever got on first drives. The passenger can only drop presents.
            this.wantJump = 0
            this.face = s.pilot.face
            this.x = s.pilot.x - this.face * 9
            this.y = s.pilot.y
            this.vx = s.pilot.vx
            return
        }
        this.fuel -= dt
        if (this.dir) this.face = this.dir
        this.vx += clamp(this.dir * 112 - this.vx, -260 * dt, 260 * dt)
        this.vy += clamp(this.climb * 60 - this.vy, -300 * dt, 300 * dt)
        this.x += this.vx * dt
        this.y += this.vy * dt
        if (this.y > SKY_LOW) this.y += (SKY_LOW - this.y) * Math.min(1, 5 * dt)
        this.y = Math.max(SKY_TOP, this.y)
        s.x = this.x
        s.y = this.y
        if (this.fuel < 3 && this.nag <= 0) {
            this.nag = 4
            this.tell("CARROTS LOW! FIND A ROOF")
        }
        // Out of carrots: hold on a little longer if there is only air below.
        const over = this.roofs.some(r => this.x > r.x + 6 && this.x < r.end() - 6)
        const hop = this.wantJump > 0
        if (!hop && (this.fuel > 0 || !over && this.fuel > -1.5)) return
        s.flight = Flight.Leaving
        const vx = clamp(this.vx, -QUEST_SPEED, QUEST_SPEED)
        for (const who of this.santas()) {
            who.vy = hop ? -90 : 0
            who.vx = vx
            who.wantJump = 0
            who.airJump = true
            who.safe = Math.max(who.safe, 0.8)
        }
        this.stableTimer = 4
        this.treats = this.treats.filter(t => t.food != Food.Carrot)
        this.geese = []
        this.play(Sound.Sleigh)
    }

    private bringSleighBack(dt: number) {
        if (this.sleigh || !this.stable) return
        this.stableTimer -= dt
        if (this.stableTimer <= 0) this.sleigh = new Sleigh(this.stable.x, this.stable.y)
    }

    private moveGeese(dt: number) {
        if (this.riding()) {
            this.gooseTimer -= dt
            if (this.gooseTimer <= 0) {
                this.gooseTimer = between(2.4, 3.6)
                this.geese.push(new Goose(this.x + this.face * 120, clamp(this.y - 6 + between(-9, 9), 24, 48), -this.face * 45))
                this.once("GEESE! FLY AROUND THEM")
            }
        }
        this.geese = this.geese.filter(g => {
            g.age += dt
            g.x += g.vx * dt
            g.y += Math.sin(g.age * 4) * 10 * dt
            if (this.riding() && Math.abs(g.x - this.x) < 13 && Math.abs(g.y - this.y + 6) < 9 && this.safe <= 0) {
                // a goose costs carrots, not milk
                this.fuel -= 2.5
                this.safe = 1
                this.play(Sound.Hurt)
                for (let i = 0; i < 6; i++) this.dust(this.x + this.face * 14, this.y - 4, i % 2 ? 14 : 1)
                this.tell("HONK! LOST CARROTS")
                return false
            }
            return g.age < 6
        })
    }

    // ------------------------------------------------------------ treats and the flag
    gobble(food: Food) {
        if (food == Food.Cookie) this.eat(1)
        else if (food == Food.Milk) this.milk = Math.min(this.maxMilk, this.milk + 2)
        else if (food == Food.Umbrella) this.openUmbrella()
        else if (food == Food.Chocolate) this.growBig()
        else this.fuel = Math.min(FUEL, this.fuel + 4)
    }

    private checkFlag() {
        if (!this.on || Math.abs(this.x - this.goal) > 10 || this.ending) return
        const left = this.need() - this.delivered
        if (left <= 0 && !this.boss()) {
            this.won = true
            this.ending = "LEVEL CLEAR!"
        } else if (this.nag <= 0) {
            this.nag = 3
            this.tell(left > 0 ? left + " MORE TO DELIVER!" : "BEAT " + (this.foes.some(g => g.kind == Kind.RobotSanta) ? "ROBOT SANTA!" : this.foes.some(g => g.kind == Kind.Scrooge) ? "SCROOGE!" : this.foes.some(g => g.kind == Kind.RatKing) ? "THE RAT KING!" : "THE BIG GRUMP!"))
        }
    }
}
