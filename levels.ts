// The campaign. Change these, or add your own!
//
// Each piece of text in roofs is one house. Every letter is something on its roof,
// from left to right:
//   c  chimney            f  chimney with a fire     d  deep snow
//   h  chimney into a house                          p  the same, with a dog
//   g  grump              b  the big grump           l  tangled lights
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
        ".c", "^c", "~.c", ".g", "vp.k", "+c.l", "mc", "^.g.c", "~c", "-.c", "."
    ]),
    new Level("REINDEER ROW", 9, false, [
        ".c", "^c.g", "..s..", "c.c", "vf.c", "c.f", "^h.c", "m.f", "-c.c", "~f", "c.c", "."
    ]),
    new Level("WINDY WAY", 8, true, [
        ".c", "u.c", "^c..", "-d.c", "h.k", "~^c.", "vu.g.", "+c.c", "m.c", "^l.c", "vc.", "."
    ]),
    new Level("FROSTY HEIGHTS", 10, true, [
        ".c", "~^c.l", "g.f", "^m.c", "..s..", "vf.g.c", "~c.f", "^p.l.c", "g.k.g", "-f.c", "m~", "~^c.g.f", "vc.l", "."
    ]),
    new Level("BIG GRUMP MANOR", 9, true, [
        ".c", "^f.g", "~c.l.c", "..s..", "vf.f", "^h.g.c", "-m.k", "~vc.f", "l.c.g", "p.c", "m", "..b..", "."
    ])
]
