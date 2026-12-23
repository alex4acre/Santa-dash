// The campaign. Change these, or add your own!
//
// Each piece of text in roofs is one house. Every letter is something on its roof,
// from left to right:
//   c  chimney            f  chimney with a fire     d  deep snow
//   h  chimney into a house                          p  the same, with a dog
//   g  grump              b  the big grump           l  tangled lights
//   k  cookies            m  milk                    s  sleigh with reindeer
//   .  nothing, just space
// Put these first to change the house itself:
//   ~  icy                ^  higher than the last    v  lower than the last
// The finish flag is always on the last roof.
class Level { constructor(public name: string, public need: number, public roofs: string[]) { } }

const LEVELS = [
    new Level("MAPLE STREET", 5, [
        "..", "c", "^c", "kc", "vd.c", "c", "^hk", "mc", "."
    ]),
    new Level("GRUMP LANE", 6, [
        ".c", "^c", "~.c", ".g", "vp.k", "c.l", "mc", "^.g.c", "~c", "vlc", "."
    ]),
    new Level("REINDEER ROW", 9, [
        ".c", "^c.g", "..s..", "c.c", "vf.c", "c.f", "^h.c", "m.f", "vc.c", "~f", "c.c", "."
    ]),
    new Level("FROSTY HEIGHTS", 10, [
        ".c", "~^c.l", "g.f", "^m.c", "..s..", "vf.g.c", "~c.f", "^p.l.c", "g.k.g", "vf.c", "m~", "~^c.g.f", "vc.l", "."
    ]),
    new Level("BIG GRUMP MANOR", 9, [
        ".c", "^f.g", "~c.l.c", "..s..", "vf.f", "^h.g.c", "m.k", "~vc.f", "l.c.g", "p.c", "m", "..b..", "."
    ])
]
