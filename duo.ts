// Two Santas on the same roofs at the same time. Each has three lives. One who
// falls floats back in beside the other, and the last Santa standing wins.
//
// Duo is player 1 and also the world: the roofs, the blizzard and the camera.
// Racer is what both have, and player 2 is a plain Racer in the same world.

const DUO_LIVES = 3
const DUO_LEAD = 86             // farthest the first Santa gets ahead of the blizzard
const AWAY_TIME = 1.2           // seconds before a fallen Santa comes back
const FLOAT_SPEED = 48          // how fast he floats down
const FLOAT_TIME = 4            // seconds until the balloon pops

class Racer extends Run {
    lives = DUO_LIVES
    away = 0                    // seconds until he is back
    floating = false            // on his way down, and nothing can hurt him
    protected balloon = 0       // seconds of floating left
    mate: Racer = null
    private hurt = ""           // what just went wrong

    constructor(public number: number, hard: number) { super(true, false, true, hard) }

    protected burn() {
        if (this.floating || this.shrink()) this.vy = -JUMP
        else this.hurt = "BURNED!"
    }

    jump() { if (this.away <= 0) super.jump() }
    drop() { if (this.away <= 0) super.drop() }
    startRush() { if (this.away <= 0) super.startRush() }

    // One tick of this Santa only
    act(dt: number) {
        this.wait -= dt
        this.safe -= dt
        this.ledge -= dt
        this.wantJump -= dt
        this.rush = Math.max(0, this.rush - dt)
        this.gifts = this.gifts.filter(g => this.moveGift(g, dt))
        if (this.away > 0) {
            this.away -= dt
            if (this.away <= 0) this.comeBack()
            return
        }
        if (this.floating) {
            this.airJump = true         // he can flutter until he lands
            this.vy = Math.min(this.vy, FLOAT_SPEED)
        }
        this.moveSanta(dt, this.x / METRE)
        if (this.floating) {
            this.vy = Math.max(this.vy, -70)
            this.y = Math.max(this.y, 34)
            this.balloon -= dt
            if (this.on || this.balloon <= 0) this.floating = false
        }
        this.treats = this.treats.filter(t => this.keepTreat(t))
        if (!this.floating) this.meetOwners()
        if (this.y > 140) this.hurt = "FELL!"
        else if (this.trapped && this.storm > this.x + 1) this.hurt = "SNOWED IN!"
        if (this.hurt) this.lose()
    }

    private lose() {
        this.tell("P" + this.number + " " + this.hurt)
        this.play(Sound.Hurt)
        for (let i = 0; i < 10; i++) this.dust(this.x, Math.min(this.y, 116) - 6, i % 2 ? 1 : 5)
        this.hurt = ""
        this.lives--
        this.away = AWAY_TIME
        this.rush = 0
        this.umbrella = 0
        this.might = 0
        this.hat = false
        this.sliding = false
        this.floating = false
        this.on = null
    }

    // Floats in over a roof, close to the other Santa
    private comeBack() {
        const m = this.mate
        const near = m.away > 0 ? this.storm + 50 : m.x
        let spot = near
        for (const r of this.roofs) {
            if (r.end() < near + 25 || r.sink > 0) continue
            spot = Math.max(near, r.x + 10)
            break
        }
        this.x = clamp(spot, this.storm + 25, this.storm + DUO_LEAD)
        this.y = 34
        this.balloon = FLOAT_TIME
        this.vx = m.away > 0 ? 0 : m.vx
        this.vy = 0
        this.face = 1
        this.floating = true
        this.trapped = false
        this.rising = false
        this.wantJump = 0
        this.ledge = 0
        this.play(Sound.Sleigh)
    }

    // Lands on the other one's head and bounces off
    bounceOn(o: Racer) {
        if (this.away > 0 || o.away > 0 || this.floating || o.floating) return
        const over = o.y - this.y
        if (this.vy < 40 || Math.abs(this.x - o.x) > 9 || over < 9 || over > 17) return
        this.vy = -150
        this.on = null
        this.ledge = 0
        this.rising = false
        o.vx *= 0.4
        this.play(Sound.Stomp)
        for (let i = 0; i < 6; i++) this.dust(o.x, o.y - 15, i % 2 ? 5 : 1)
    }
}

class Duo extends Racer {
    second: Racer
    private secondFirst = false // who moves first, so both get their share of the cookies

    constructor(hard: number) {
        super(1, hard)
        const s = new Racer(2, hard)
        this.second = s
        s.roofs = this.roofs
        s.mate = this
        this.mate = s
        s.told = this.told          // say each hint once, not twice
        // chance decides who starts in front
        if (Math.random() < 0.5) s.x = 34
        else {
            s.x = this.x
            this.x = 34
        }
    }

    santas(): Racer[] { return [this, this.second] }

    // 1 or 2, or 0 for a tie
    winner(): number {
        const s = this.second
        const lead = this.lives - s.lives || this.delivered - s.delivered
        return lead > 0 ? 1 : lead < 0 ? 2 : 0
    }

    step(dt: number) {
        if (this.ending) return
        this.time += dt
        const s = this.second
        s.time = this.time
        s.storm = this.storm
        s.say = this.say
        s.sound = this.sound
        s.puff = this.puff
        let ahead = this.x
        if (s.away <= 0) ahead = Math.max(ahead, s.x)
        if (ahead > 50 * METRE) this.blow(dt, ahead / METRE)
        s.gusts = this.gusts
        this.moveOwners(dt, this.santas())
        s.owners = this.owners
        s.junk = this.junk
        this.secondFirst = !this.secondFirst
        const a = this.secondFirst ? s : this
        const b = this.secondFirst ? this : s
        a.act(dt)
        b.treats = a.treats
        b.junk = a.junk
        b.act(dt)
        a.treats = b.treats
        a.junk = b.junk
        a.bounceOn(b)
        b.bounceOn(a)
        this.moveRoofs(dt)

        // The blizzard follows whoever is in front.
        let front = this.storm
        let pace = 1
        for (const r of this.santas()) if (r.away <= 0) {
            front = Math.max(front, r.x)
            if (r.wind() < 0) pace = HELD_BACK
        }
        if (this.dir || s.dir) this.moving = true
        if (this.moving) this.storm += this.stormPace(front / METRE) * pace * dt
        this.storm = Math.max(this.storm, front - DUO_LEAD)
        this.farthest = Math.max(this.farthest, (front - 20) / METRE)
        while (this.roofs[0].end() < this.storm - 50) this.roofs.shift()
        while (this.roofs[this.roofs.length - 1].x < this.storm + 340) this.addRoof()

        if (this.lives <= 0 || s.lives <= 0) this.ending = "LAST SANTA STANDING"
    }
}
