# Santa Dash

An endless rooftop run for [MakeCode Arcade](https://arcade.makecode.com). The
blizzard closes in behind you: keep moving, time your jumps, and drop presents
down the chimneys.

| Button | Does |
| --- | --- |
| Left / right | Run (and pick 1 or 2 players on the title) |
| A | Jump, hold to go higher |
| B | Drop a present |
| Down | Sugar rush, when the cookie bar is full |

- **Ice** is slippery, **deep snow** slows you down, and **cracked snow** falls
  away soon after you land on it.
- **The blizzard** shoves you along and can push you off a roof. It only buries
  you if a chimney traps you.
- **Chimney fires** flare up and die down. A flare burns presents, and burns you
  if you land on it.
- **Cookies** and deliveries fill the bar, and **milk** fills it at once. A sugar
  rush makes you faster and lets you jump again in mid-air.
- **The sleigh** sometimes waits above a roof. Land on it and it carries you over
  the houses while you drop presents, then sets you down on a roof.
- **Two players** share one controller. Each has three lives, and you pass it
  over after every one. The farthest single run wins.

## Editing

In MakeCode Arcade choose Import, then Your GitHub Repo.

- `run.ts` has the rules. The speeds, jump and gaps to tune are near the top and
  in `addRoof`.
- `draw.ts` draws the screen, `art.ts` has the pictures, and the colors are the
  `palette` in `pxt.json`.
- `main.ts` has the buttons, menus, lives and sounds.
