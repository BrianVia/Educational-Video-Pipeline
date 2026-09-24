# Style guide: "Biscuit's Wild Family"

A 6–7 minute painted storybook episode for ages 7–10 about how wolves became dogs.
Everything is painted in code with p5.brush (watercolour washes, ink outlines, paper grain), rendered frame by frame.

## Look in one sentence

A picture book that moves: flat 2D shapes in soft watercolour and boiling ink on warm paper, big clear silhouettes,
cold blue wilderness warmed by firelight, and a cozy present-day home.

## Canvas and safe areas

- 1920×1080, 24 fps, y down.
- **Caption band:** players draw subtitles over the bottom of the frame. Keep labels and faces that carry the story
  above y 880. Backgrounds and feet may go lower.
- Side margins: keep labels at least 96 px from the left and right edges.
- One focal point per shot. Characters that carry a read are big: a hero dog or wolf in a medium shot is 35–50% of
  frame height, and a close-up face can fill half the frame.

## Palette

Soft, saturated, never pure black or white. Use these names (in `PAL`), and mix from them.

| role | name | hex |
|---|---|---|
| paper | `paper` | #F3EBDC |
| ink (all outlines, text) | `ink` | #2B2233 |
| cream (highlights, label cards) | `cream` | #FFF5E2 |
| night sky deep | `night` | #1F2550 |
| night sky | `indigo` | #2F3C7A |
| dusk blue | `dusk` | #4A5C95 |
| snow | `snow` | #E8EEF6 |
| snow shadow | `snowSh` | #AFBEDA |
| pine | `pine` | #2E4F4F |
| fire amber | `amber` | #F2A541 |
| fire orange | `flame` | #E0672B |
| firelight glow (use `glow()`) | `glowC` | #FFC766 |
| inheritance thread | `teal` | #3A9C98 |
| home wall | `wall` | #E9C9A8 |
| home rug / accent | `rose` | #E27A92 |
| lamp / ochre | `ochre` | #E8AA38 |
| meadow | `sap` | #6E9F58 |
| day sky | `sky` | #8EC3E6 |

### Character colours

| character | coat | dark | light |
|---|---|---|---|
| Biscuit (present-day dog) | tan #D9A86C | ear brown #8A5A3B | cream #F6E7CC |
| Ember (calm wolf) | warm grey-brown #9C8877 | #5E5048 | chest blaze and muzzle cream #F1E6D3 |
| Frost (nervous wolf) | cool silver-grey #95A0B4 | saddle #505A73 | #DCE2EC |
| other pack wolves | between Ember and Frost | | |
| silver fox (wild type) | charcoal #3C3A44 | #26242C | silver tips #C8CCD6 |

## Colour meaning (keep it consistent all episode)

- **Warm amber light = people** (the camp, the fire, food, safety). The wild is blue. A wolf stepping into the amber is a
  wolf getting closer to people.
- **Teal thread = inheritance.** A soft painted teal line runs from a parent to its pups when the story is about traits
  being passed down. Never use teal lines for anything else.
- **Rose arrow = "this one".** A painted rose arrow (`pointer()`) touches whatever the narrator is naming, one thing
  at a time, and leaves before any participation pause. Never use rose arrows for anything else.
- **A page = one generation.** The family album's pages are the unit of time. Page frames are cream with an ochre edge.

## Characters

All canines (wolves, dogs, foxes) come from one parametric rig, so they share one drawing style and the wolf-to-dog
change can be shown as a smooth change of traits.

- **Side view is the default** (clear silhouettes, readable legs and tails). Faces act through ears, eyes, brows, mouth
  and tail. Close-ups may use a front face view.
- **Wolves:** long legs, deep chest, long snout, upright triangular ears, straight bushy tail that hangs or streams,
  narrow amber eyes. Dignified, not scary: no bared fangs, no snarls, no red eyes.
- **Biscuit:** small scruffy mixed-breed dog. Big head for its body, floppy ears, round dark eyes, bristly eyebrow
  tufts, curly tail, cream chest and muzzle. Expressive and a little funny, never babyish.
- **Pups:** big heads, short legs, round eyes, fuzzy outlines.
- **People (Ice Age):** simple round-headed storybook figures in hide parkas with fur trim, warm browns; a child and
  adults. Respectful and ordinary: people working, eating, sitting by the fire. No cavemen clichés (no clubs, no
  grunting, no loincloths).
- **Scientist (1960s Siberia):** a woman in a warm coat and headscarf with a notebook. Kind, patient.

## Typography and labels

- Labels are for key terms, numbers and short takeaways only: TRAITS, INHERIT, GENERATION, EVOLUTION,
  15,000+ YEARS AGO, 1959. One to four words.
- Font: Baloo 2 ExtraBold (bundled in `assets/fonts`). Ink-coloured text on a cream torn-paper card with an ink outline,
  tilted slightly. Minimum cap height 56 px on screen.
- A label pops in with a small overshoot when the narrator says the word, holds at least 2.5 s, and leaves by folding
  away or fading. Never put dense text on screen, and never show a label that disagrees with the narration.
- Labels sit in the top half of the frame and never in the caption band.

## Texture and light

- Characters: flat `wash` colour plus ink outline (sw about 0.8–1.6 by size). A second flat shade for the far legs and
  underside. A few painted fur tufts on outlines, not noise.
- Backgrounds: soft watercolour `fill` shapes, few and big. Snow gets a pale blue shadow side. Stars are hashed, fixed.
- Light: firelight and lamps use `glow()` (additive), painted before the characters in front of it. Characters near
  the fire get a warm rim on the fire side.

## Motion

- Linework boils at 12 drawings per second. Anything still keeps its drawing between boils (`boilSeed`).
- Animals move like animals: weight shifts before steps, heads lead, tails follow through, ears react first.
- Characters are never frozen: breathing, ear flicks, tail sways, blinks. No constant bouncing.
- Cameras drift slowly or push in on the important thing. No shakes except for a tiny, rare comic beat.
- Hold after every important read. Fast actions, slow meanings.
- No flashing, no strobing, no rapid cuts. Transitions are gentle: page turns (the album), match cuts, paper wipes,
  and irises.

## Shot grammar

- Present-day home scenes: warm, cozy, close. Night window, lamp, rug, a big cushion.
- The album: a large open book seen from above on the rug; its pages are windows into the past. Turning a page is how
  we move through generations and time.
- Ice Age: wide snowy valley under a blue night sky, a small camp with a fire, hide tents. Distant mammoth silhouettes
  may appear once as setting.
- Fox farm (1959): a snowy research farm with wooden fences and simple pens, overcast daylight.
- Breeds finale: bright day meadow, wide lineup, then back home at night.
