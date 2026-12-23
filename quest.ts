// The campaign: no blizzard, so Santa can go back and forth. He has to deliver
// enough presents and reach the flag before his milk runs out.
// quest.ts adds to the rules in run.ts, and the houses are in levels.ts.

const MILK = 4                  // hits Santa can take
const QUEST_SPEED = 76
const SPACING = 62              // between things on a roof
const FUEL = 9                  // seconds of flying on a full tank of carrots
const DAZE = 0.6
const SAFE = 1.8                // seconds after a hit when nothing else can hit him
const SKY_TOP = 30              // the highest and lowest the sleigh can fly
const SKY_LOW = 52

class Grump {
    vy = 0
    face = -1
    throwing = 1.2              // seconds until the next candy cane
    hop = 2
    hurt = 0                    // the big one blinks for a moment after a bump
    hits: number
    y: number
    constructor(public x: number, public home: Roof, public big: boolean) {
        this.y = home.top(x)
        this.hits = big ? 3 : 1
    }
    height() { return this.big ? 26 : 13 }
    reach() { return this.big ? 14 : 8 }
}

// A candy cane flies out, slows down and comes back, like a boomerang.
class Cane {
    age = 0
    constructor(public x: number, public y: number, public vx: number, public pull: number) { }
}

class Goose {
    age = 0
    constructor(public x: number, public y: number, public vx: number) { }
}

class Tangle { constructor(public x: number, public y: number) { } }

class Quest extends Run {
    milk = MILK
    dazed = 0
    safe = 0
    fuel = 0
    won = false
    grumps: Grump[] = []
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

    constructor(public level: Level) {
        super(false, true)
        this.storm = -9999
        this.build()
        this.firm = this.roofs[0]
        this.x = 14
        this.y = this.roofs[0].top(14)
    }

    camera() { return this.house ? this.house.view : this.view }
    topSpeed(m: number) { return QUEST_SPEED }
    need() { return this.level.need }
    boss() { return this.grumps.some(g => g.big) }

    private build() {
        let x = 0
        let y = 85
        const plans = this.level.roofs
        for (let i = 0; i < plans.length; i++) {
            let things = ""
            let snow = Snow.Packed
            for (let k = 0; k < plans[i].length; k++) {
                const c = plans[i].charAt(k)
                if (c == "~") snow = Snow.Ice
                else if (c == "^") y -= 12
                else if (c == "v") y += 12
                else things += c
            }
            y = clamp(y, 70, 98)
            const r = new Roof(x, SPACING * (things.length + 1), y, y, snow)
            r.color = [6, 4, 11, 14][i % 4]
            this.roofs.push(r)
            for (let k = 0; k < things.length; k++) this.place(things.charAt(k), r, x + SPACING * (k + 1))
            this.goal = r.end() - 24
            x = r.end() + 30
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
        else if (c == "g" || c == "b") this.grumps.push(new Grump(x, r, c == "b"))
        else if (c == "l") this.tangles.push(new Tangle(x, y))
        else if (c == "m") this.treats.push(new Treat(x, y - 14, Food.Milk))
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
    }

    drop() { if (this.dazed <= 0) super.drop() }

    // ------------------------------------------------------------ one tick
    step(dt: number) {
        if (this.ending) return
        this.time += dt
        if (this.dazed > 0) this.climb = 0      // too dizzy for a chimney
        if (this.indoors(dt)) return
        this.wait -= dt
        this.ledge -= dt
        this.wantJump -= dt
        this.nag -= dt
        this.safe -= dt
        this.dazed -= dt
        this.rush = Math.max(0, this.rush - dt)
        if (this.dazed > 0 || this.caught) this.dir = 0

        this.moveSleigh(dt, 0)
        this.bringSleighBack(dt)
        if (this.riding()) this.ride(dt, 0)
        else {
            if (this.caught) this.vx = 0
            this.moveSanta(dt, 0)
        }
        this.x = clamp(this.x, 6, this.roofs[this.roofs.length - 1].end() - 6)
        if (this.on) this.firm = this.on

        this.gifts = this.gifts.filter(g => this.moveGift(g, dt) && !this.bonk(g))
        this.treats = this.treats.filter(t => this.keepTreat(t))
        this.checkTangles()
        for (const g of this.grumps) this.moveGrump(g, dt)
        this.grumps = this.grumps.filter(g => g.hits > 0)
        this.canes = this.canes.filter(c => this.moveCane(c, dt))
        this.moveGeese(dt)

        if (this.y > 140) this.climbBack()
        this.checkFlag()

        const ahead = clamp(this.x - 80 + this.face * 22, 0, this.roofs[this.roofs.length - 1].end() - 160)
        this.view += (ahead - this.view) * Math.min(1, 4 * dt)
    }

    // ------------------------------------------------------------ getting hurt
    protected hurt(fromX: number) {
        if (this.safe > 0 || this.ending) return
        this.safe = SAFE
        if (this.ringBell()) return
        this.milk--
        this.play(Sound.Hurt)
        for (let i = 0; i < 6; i++) this.dust(this.x, this.y - 8, 1)
        if (this.milk <= 0) {
            this.ending = "OUT OF MILK!"
            return
        }
        this.dazed = DAZE
        this.on = null
        this.ledge = 0
        this.wantJump = 0
        this.vx = this.x < fromX ? -45 : 45
        this.vy = -70
    }

    protected burn() {
        this.hurt(this.x + this.face)
        this.vy = -130          // hop off, ouch
    }

    leaveHouse(caught: boolean) {
        super.leaveHouse(caught)
        this.safe = 1
    }

    // He fell between the houses: back to the last roof, one glass poorer.
    private climbBack() {
        const r = this.firm
        this.safe = 0
        this.hurt(this.x)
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

    // ------------------------------------------------------------ grumps
    private moveGrump(g: Grump, dt: number) {
        const dx = this.x - g.x
        const dy = this.y - g.y
        const near = Math.abs(dx) < 95 && Math.abs(dy) < 45
        const ground = g.home.top(g.x)
        g.hurt -= dt
        if (near) {
            g.face = dx < 0 ? -1 : 1
            this.once(g.big ? "BUMP HIS HEAD 3 TIMES!" : "A GRUMP! JUMP ON HIM")
            g.throwing -= dt
            if (g.throwing <= 0 && g.hurt <= 0) {
                g.throwing = g.big ? 1.7 : 2.3
                this.canes.push(new Cane(g.x, g.y - 8, g.face * 105, -g.face * 105))
            }
            if (g.big) {
                g.x = clamp(g.x + g.face * 24 * dt, g.home.x + 16, g.home.end() - 16)
                g.hop -= dt
                if (g.hop <= 0 && g.y >= ground) {
                    g.hop = 2.4
                    g.vy = -120
                }
            }
        }
        g.vy += GRAVITY * dt
        g.y = Math.min(ground, g.y + g.vy * dt)
        if (g.y >= ground) g.vy = 0

        const top = g.y - g.height()
        if (this.riding() || Math.abs(dx) > g.reach() || this.y < top || this.y - 14 > g.y) return
        if (this.vy > 20 && this.y < top + 9) {
            this.vy = -140
            this.on = null
            this.ledge = 0
            this.strike(g)
        } else if (g.hurt <= 0) this.hurt(g.x)
    }

    private strike(g: Grump) {
        if (g.hurt > 0) return
        g.hits--
        g.hurt = 0.9
        this.play(Sound.Stomp)
        for (let i = 0; i < 8; i++) this.dust(g.x, g.y - 8, i % 2 ? 7 : 1)
        if (g.hits > 0) return
        this.eat(2)
        if (g.big) this.tell("BIG GRUMP IS BEATEN!")
    }

    // A present on the head works too.
    private bonk(gift: Gift): boolean {
        for (const g of this.grumps)
            if (Math.abs(gift.x - g.x) < g.reach() && gift.y > g.y - g.height() && gift.y < g.y + 3) {
                this.strike(g)
                return true
            }
        return false
    }

    private moveCane(c: Cane, dt: number): boolean {
        c.age += dt
        c.vx += c.pull * dt
        c.x += c.vx * dt
        if (!this.riding() && Math.abs(c.x - this.x) < 7 && c.y > this.y - 15 && c.y < this.y + 2 && this.safe <= 0) {
            this.hurt(c.x)
            return false
        }
        return c.age < 2
    }

    // ------------------------------------------------------------ flying
    protected takeOff(m: number) {
        this.fuel = FUEL
        this.gooseTimer = 2.5
        this.caught = null
        this.tell("FLY! GRAB CARROTS")
        const end = this.roofs[this.roofs.length - 1].end()
        for (let x = this.x + 130, i = 0; x < end - 40; x += 150, i++)
            this.treats.push(new Treat(x, [32, 44, 38][i % 3], Food.Carrot))
    }

    protected ride(dt: number, m: number) {
        const s = this.sleigh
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
        this.vy = hop ? -90 : 0
        this.vx = clamp(this.vx, -QUEST_SPEED, QUEST_SPEED)
        this.wantJump = 0
        this.airJump = true
        this.safe = Math.max(this.safe, 0.8)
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
        else if (food == Food.Milk) this.milk = Math.min(MILK, this.milk + 2)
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
            this.tell(left > 0 ? left + " MORE TO DELIVER!" : "BEAT THE BIG GRUMP!")
        }
    }
}
