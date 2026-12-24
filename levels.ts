// The campaign. Change these, or add your own!
//
// Each piece of text in roofs is one house. Every letter is something on its roof,
// from left to right:
//   c  chimney            f  chimney with a fire     d  deep snow
//   h  chimney into a house                          p  the same, with a dog
//   g  grump              b  the big grump           l  tangled lights
//   n  nutcracker         r  little rat              R  the Rat King
//   o  homeowner with a ladder
//   x  Scrooge, who runs away                       X  Scrooge's last stand
//   N  giant nutcracker machine                     Z  Robot Santa
//   M  chocolate milk, which makes Santa a giant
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
        "..", "co", "^c", "-k.c", "d.c", "+c", "^hk", "m.oc", "."
    ]),
    new Level("GRUMP LANE", 6, false, [
        ".c", "^co", "~.c", ".g", "vp.k", "+c.l", "moc", "^.g.c", "~c.o", "-.c", "."
    ]),
    new Level("REINDEER ROW", 9, false, [
        ".c", "^c.g", "..s..", "c.oc", "vf.c", "c.f", "^h.c", "mo.f", "-c.c", "~f", "c.oc", "."
    ]),
    new Level("WINDY WAY", 8, true, [
        ".c", "u.c", "^cMo", "-d.c", "h.ko", "~^c.", "vu.g.", "+c.oc", "m.c", "^l.c", "vc.", "."
    ]),
    new Level("FROSTY HEIGHTS", 10, true, [
        ".c", "~^c.l", "g.f", "^m.co", "..s..", "vf.g.c", "~c.f", "^p.l.co", "g.k.g", "-f.c", "m~", "~^c.g.f", "vco.l", "."
    ]),
    new Level("BIG GRUMP MANOR", 9, true, [
        ".c", "^f.g", "~co.l.c", "..s..", "vfo.f", "^h.g.c", "-m.k", "~vc.f", "l.c.g", "p.oc", "m", "..b..", "."
    ]),
    new Level("NUTCRACKER LANE", 8, false, [
        ".c", "+c", "^.n", "c.oc", "-m.c", "m.n.", "vh.c", "~c.o", "+c.n", "l.c", "^co.k", "."
    ]),
    new Level("SUGAR PLUM SQUARE", 9, false, [
        ".c", "^.Mr.", "c.o.c", "..s..", "vr.c", "+f.c", "k.n", "^p.oc", "m.r", "~c.l", "-c.n", "c.oc", "."
    ]),
    new Level("CLOCK TOWER ROW", 10, true, [
        ".c", "^c.n", "u.oc", "-c.r.c", "g.n", "+c.ko", "^m.c", "~f.c", "..s..", "vn.c", "m.c.g", "-r.c", "c.oc", "."
    ]),
    new Level("RAT KING CASTLE", 9, true, [
        ".c", "^r.c", "-c.n", "fo.m", "+h.c", "m.n.r", "..s..", "vfo.c", "~c.r", "g.c.n", "^c.oc", "mk.m", "..R..", "."
    ]),
    new Level("COUNTING HOUSE ROW", 9, false, [
        ".c", "c.x", "^f.c", "+co", "-m.c", "c.l.x", "h.co", "~c", "^c.x", "k.f", "c.m.c", "."
    ]),
    new Level("HUMBUG HILL", 9, false, [
        "..c", "+c.x", "+co", "-c.k", "-f.c", "+m.x", "^c.o", "~-c", "vc.l", "+f.c.x", "-mo.c", "c.c", "."
    ]),
    new Level("SCROOGE ALLEY", 11, true, [
        ".c", "^c.x", "u.c", "..s..", "co.c", "vfMx", "~c.c", "m.l.c", "+c.x", "-f.co", "h.k", "^c.m.x", "vc.c", "c.o", "."
    ]),
    new Level("THE LAST STAND", 8, true, [
        ".c", "co.x", "^f.c", "-m.c", "c.x", "vp.o", "+c.k", "-f.x", "c.m.o", "^c.c", "um", "..X..", "."
    ]),
    new Level("TOY FACTORY ROW", 8, false, [
        ".c", "+co", "c.n", "^cM.", "..N..", "-m.c", "vc.f", "h.co", "~c", "c.k.N", "^c.c", "."
    ]),
    new Level("CLOCKWORK LANE", 9, true, [
        ".c", "^c.n", "u.co", "-c.k", "M.N.", "c.c", "+m.f", "..s..", "vc.l.c", "~c.n", "c.o.c", "N..", "."
    ]),
    new Level("STEAM STREET", 10, false, [
        "..c", "-c.k", "+f.co", "^cM.", ".N.n", "vm.c", "c.l.c", "p.o", "+c.f", "-d.c", "m.M", ".N..", "^c.c", "c.o", "."
    ]),
    new Level("ROBOT SANTA", 8, true, [
        ".c", "co.n", "^f.c", "-m.c", ".MN.", "c.c", "+c.ko", "..s..", "vc.f", "~c.c", "m.c", "u.mM", "..N.N.N.Z", "."
    ])
]
