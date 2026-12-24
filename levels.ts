// The campaign. Change these, or add your own!
//
// Each piece of text in roofs is one house. Every letter is something on its roof,
// from left to right:
//   c  chimney            f  chimney with a fire     d  deep snow
//   h  chimney into a house                          p  the same, with a dog
//   g  grump              b  the big grump           l  tangled lights
//   n  nutcracker         r  little rat              R  the Rat King
//   o  homeowner with a ladder
//   k  cookies            m  milk                    s  sleigh with reindeer
//   u  umbrella           .  nothing, just space
// Put these first to change the house itself:
//   +  slopes up          -  slopes down, to slide on
//   ~  icy                ^  higher than the last    v  lower than the last
// The finish flag is always on the last roof.
// need is how many presents to deliver. Windy levels have gusts.
class Level { constructor(public name: string, public need: number, public windy: boolean, public roofs: string[]) { } }

const LEVELS = [
    new Level("MAPLE STREET", 5, false, [
        "..", "c", "^c", "-k.c", "d.c", "+c", "^hk", "mc", "."
    ]),
    new Level("GRUMP LANE", 6, false, [
        ".c", "^co", "~.c", ".g", "vp.k", "+c.l", "mc", "^.g.c", "~c", "-.c", "."
    ]),
    new Level("REINDEER ROW", 9, false, [
        ".c", "^c.g", "..s..", "c.c", "vf.c", "c.f", "^h.c", "m.f", "-c.c", "~f", "c.oc", "."
    ]),
    new Level("WINDY WAY", 8, true, [
        ".c", "u.c", "^c..", "-d.c", "h.ko", "~^c.", "vu.g.", "+c.c", "m.c", "^l.c", "vc.", "."
    ]),
    new Level("FROSTY HEIGHTS", 10, true, [
        ".c", "~^c.l", "g.f", "^m.co", "..s..", "vf.g.c", "~c.f", "^p.l.c", "g.k.g", "-f.c", "m~", "~^c.g.f", "vc.l", "."
    ]),
    new Level("BIG GRUMP MANOR", 9, true, [
        ".c", "^f.g", "~c.l.c", "..s..", "vf.f", "^h.g.c", "-m.k", "~vc.f", "l.c.g", "p.oc", "m", "..b..", "."
    ]),
    new Level("NUTCRACKER LANE", 8, false, [
        ".c", "+c", "^.n", "c.oc", "-k.c", "m.n.", "vh.c", "~c", "+c.n", "l.c", "^c.k", "."
    ]),
    new Level("SUGAR PLUM SQUARE", 9, false, [
        ".c", "^..r.", "c.o.c", "..s..", "vr.c", "+f.c", "k.n", "^p.c", "m.r", "~c.l", "-c.n", "c.c", "."
    ]),
    new Level("CLOCK TOWER ROW", 10, true, [
        ".c", "^c.n", "u.c", "-c.r.c", "g.n", "+c.ko", "^m.c", "~f.c", "..s..", "vn.c", "m.c.g", "-r.c", "c.c", "."
    ]),
    new Level("RAT KING CASTLE", 9, true, [
        ".c", "^r.c", "-c.n", "f.k", "+h.c", "m.n.r", "..s..", "vf.c", "~c.r", "g.c.n", "^c.oc", "mk", "..R..", "."
    ])
]
