# Santa Dash

A rooftop game for [MakeCode Arcade](https://arcade.makecode.com). Run
from the blizzard for as long as you can, race a friend on the same roofs, or
play the campaign and deliver presents to a whole town.

| Button | Does |
| --- | --- |
| Left / right | Run (and pick a game on the title, or a level) |
| A | Jump, hold to go higher |
| B | Drop a present |
| Down | Sugar rush, when the cookie bar is full |
| Hold down on a slope | Squat and slide |
| Up | Throw Santa's hat, in the campaign |
| Up / down | Fly the sleigh, in the campaign |
| Hold down on a chimney | Go inside, if it is a secret one |

On the title, left and right pick the game and up and down pick **easy, normal or
hard**. Harder means a faster blizzard, more and stronger wind, less milk and
quicker grumps.

## Slopes, wind, the hat and the umbrella

- **Sloped roofs** are slower to run up. Going down, hold down and Santa squats and
  slides much faster, right through deep snow. Jump out of a slide to go far. A
  sugar rush has to wait until you are off the slope.
- **Gusts** blow in from the left or the right, as tall as the screen, so you
  can't jump over them. Arrows at the edge warn you. Against the wind you are slow
  and your jumps are short. With it you run faster and jump farther.
- **Santa's hat** is a parachute. Press A again on the way down and keep holding.
  It works for about a second in each jump.
- **The umbrella** lasts 25 seconds. Hold A on the way down to glide. In a gust it
  lifts you up, and you can fly around until the wind has passed.

## Angry homeowners

Some houses have a ladder. Now and then the owner climbs up in his pajamas and throws
slippers, pans and alarm clocks. In the campaign a hit costs milk. Everywhere else you
stumble and drop two cookies. Jump on his head, or hit him with Santa's hat, to send
him down for a while. Drop a present on him and he goes back to bed for good
and leaves you some milk.

## Chocolate milk

It turns Santa into a giant, in every game. He stomps twice as hard, and the bar over
his head takes three hits before he is small again. He is too big for the bonus rooms.

## Bonus rooms

About half of the chimneys in the campaign, and about a third in the endless run, are secret
ways in, and nothing shows which. Stand on one, hold down, and Santa drops into a living
room decorated for Christmas. The blizzard and the grumps wait outside.

- There is a **fireplace at each end**. Press **up** at the one you came from to go back,
  or at the other one to come out **on a different roof**, farther ahead. In the campaign
  that works both ways, as often as you like.
- Eat the **cookies and milk**. Jump on the furniture to reach the high ones.
- Take the **present under the tree** to a fireplace. It holds a **magic bell**, which
  saves you once, or **spring boots**, which let you jump twice and grip ice for 25 seconds.
- Some houses have a **sleeping dog**. Running and landing near him wakes him up,
  so hold **down** to tiptoe. If he catches you he chases you out and takes the
  present back, but it never costs a life. He can't reach you on the furniture.

## Endless run: 1P and 2P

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
  over after every one. The farthest single run wins. The blizzard keeps speeding
  up until nobody can outrun it.

## 2P race: two Santas at once

Choose **2P RACE** on the title. It needs two controllers, and both players press A
to join.

- You run on the same roofs, and the blizzard follows whoever is in front.
- Each Santa has three lives. If you fall, get burned or get snowed in, a balloon
  brings you back beside the other Santa. Tap **A** to flutter on the way down.
- Land on the other Santa's head to bounce off and slow him down.
- The last Santa standing wins. There is no sleigh and there are no bonus rooms.

In 1P, 2P take turns and the campaign, either controller works.

## 2P co-op

The campaign with two Santas, for two controllers. You share the milk, the cookies
and the presents to deliver, and you have to stay on one screen. When one of you
lands on the sleigh you both ride: that one steers and both can drop presents. When
one of you goes down a chimney or climbs out, you both do, and you both get what is in
the present. The dog hears you both, and chases whoever is closest.

## Campaign

There is no blizzard, so you can go back and forth. Deliver enough presents and
reach the flag to clear a level. Your progress is saved.

- **Milk** is your health. Every hit or fall costs a glass, and bottles on the
  roofs give back two.
- **Grumps** throw candy canes that come back. Jump on their heads, or drop a
  present on them. The big one needs three bumps.
- **Santa's hat** is a boomerang: press up. It hits everyone in its way and knocks
  candy canes and nuts out of the air. It is weaker than a jump, so bosses need more
  of it, and until it is back he has no parachute.
- **Nutcrackers** march and crack nuts that roll along the roof. Jump over the nuts.
  Two jumps on the head or four hats beat one.
- **The Rat King** is a boss. He shakes, charges, and then has to rest, and he
  calls little rats. Five jumps on his crown beat him,
  and he drops milk halfway.
- **Scrooge** throws money bags, but he runs away as soon as you get close. Hit him
  first and he drops his cookies. At the end of level 14 he can't run any more.
  He jumps over you when he is cornered, and stops to count his money when he is out
  of bags. Three jumps on his hat change his mind about Christmas.
- **Giant nutcracker machines** take two jumps, or one from a giant Santa.
- **Robot Santa** is the last boss. He throws coal from behind his machines. Without them
  he overheats: steam comes out of his ears, his head spins, and he charges. Get him
  while he cools down. Five jumps, and halfway he calls another machine.
- **Tangled lights** hold you until you tap A four times.
- **The sleigh** runs on carrots. Fly with the arrows, grab more carrots, and
  dodge the geese: they knock carrots loose. Press A to hop off. It goes back to
  its roof, so you can use it again.

## Editing

In MakeCode Arcade choose Import, then Your GitHub Repo.

- `levels.ts` has the campaign levels, written as letters you can change.
- `run.ts` has the rules. The speeds, jump and gaps to tune are near the top and
  in `addRoof`.
- `house.ts` has the bonus rooms, written as letters, and the dog. `parlor.ts`
  draws them.
- `duo.ts` has the rules for two Santas at once.
- `quest.ts` has the extra rules of the campaign.
- `songs.ts` has the Christmas music, written as notes you can change, and
  `sounds.ts` has the sound effects.
- `draw.ts` draws the screen, `art.ts` has the pictures, and the colors are the
  `palette` in `pxt.json`.
- `main.ts` has the buttons, menus, lives and sounds.
