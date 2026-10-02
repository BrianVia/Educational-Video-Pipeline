# Series style: software-engineering

Painted explainers of software-engineering ideas for working engineers, built from books the owner has bought
(first: *Designing Data-Intensive Applications*, 2nd ed., ch. 6). Same medium as the rest of the pipeline (p5.brush
watercolour and ink on paper, boiling linework, flat 2D), with an engineer's-notebook setting and diagrams that move.

## Audience and voice

- A working software engineer watching to understand, not to be entertained into it. Respect their intelligence: no
  baby talk, no forced jokes, no congratulating. Precise terms, introduced once in plain language, then used
  consistently.
- Narration ~155–165 wpm, conversational, in our own words. Never read the book aloud or reproduce passages; short
  technical terms and names are fine. Episodes 8–12 minutes; a chapter becomes 3–4 episodes.
- Each episode opens on a concrete failure or puzzle within 15 s ("You wrote it. You refresh. It's gone."), then builds
  the mechanism that explains it.

## Teaching shape (the /teach-me approach)

- Every episode has a mastery checklist in three pillars (the problem, the mechanism, the trade-offs and edge cases)
  and a `docs/QUIZ.md` with questions and model answers, so `/teach-me` can verify understanding afterwards.
- 2–4 **pause and predict** moments per episode: the diagram freezes at a decision point ("the leader just died with
  an unacknowledged write; what happens to it?"), 4–6 s of silence, then the answer plays out. The rubber duck marks
  these moments (see below).
- After every demonstration, a 1.5–3 s hold to look at the result before the narration moves on.

## Setting and composition

- Background: warm notebook paper (`PAL.paper`) with a faint ruled grid and a pencil margin line; diagrams are painted
  on it. Regions and availability zones are soft watercolour zones with a hand-lettered name.
- 1920×1080. Keep labels and anything that carries the story above y 880 (captions). One focal action at a time.
- Diagrams are big: a three-node cluster fills the frame. Push in on the node or message being discussed.

## Cast (painted, consistent)

- **Nodes** (`server()`): rounded painted boxes with a small status light and a name tag. Role is shown by an object,
  not by text alone: the **leader wears a gold crown**; followers are plain. A node that is down is greyed, with its
  light off and a painted X; a lagging node shows a small clock.
- **Clients** (`client()`): a laptop or a phone with a user's initial, at the edge of the frame.
- **Data** appears as small paper cards in a monospace hand (`x = 3`, `user 42: name = "Ada"`), so values can be
  compared exactly. Versions are numbered.
- **Replication log**: a strip of numbered cards (`logStrip()`), with each follower's position marked by a cursor.
- **The rubber duck** (`duck()`): the series' small recurring mascot. It appears only at pause-and-predict moments,
  holding a question mark, and reacts after the answer. It never explains anything.

## Colour meaning (one meaning per colour, all series long)

| meaning | colour | how it appears |
|---|---|---|
| leader | gold (`PAL.ochre`) | crown, a gold rim on the node |
| a write / a change | coral (`PAL.rose`) | write envelopes, changed cards |
| a read / a reply | teal (`PAL.teal`) | read arrows and reply envelopes |
| acknowledged / safe | green (`PAL.sap`) | check marks, a green tick on a log card |
| failure / danger | flame (`PAL.flame`) | X marks, partition cracks, lost writes |
| time / lag | dusk blue (`PAL.dusk`) | clocks, lag meters, timeline rails |
| "this one" | rose arrow (`pointer()`) | the thing the narrator names |

## Text

- Labels: Baloo 2 ExtraBold cards (`label()`), one to four words: LEADER, FOLLOWER, ASYNC, FAILOVER, SPLIT BRAIN.
- Data, log entries and code: JetBrains Mono (`assets/fonts/JetBrainsMono.ttf`), on paper cards, never long. A code card
  holds at most 4 short lines.
- Always render text with the engine's lettering, never by painting glyphs.

## Motion

- Messages fly along gentle arcs between nodes at a readable speed (a hop takes 0.5–1 s); several in flight are
  staggered, never in unison.
- Time-ordering stories use sequence diagrams: one vertical lifeline per actor, time running down, messages as arrows.
- Failures are sudden but not violent: a node greys out with a small shudder; a partition is a crack drawn across a
  link. No flashing.
- Transitions: paper wipes and camera moves across the notebook; a page turn for a new topic.
