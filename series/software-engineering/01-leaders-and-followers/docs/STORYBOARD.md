# Storyboard: "Leaders and Followers"

Software-engineering series, episode 1 (DDIA 2e ch. 6, single-leader replication). Runtime about 10.5 minutes. Exact
times come from the recorded narration (`episode.txt` → `cues.js`); scenes key every action to narration cues, never to
hard-coded seconds: `S(id)`, `L(lineId).t0/.t1`, `word(lineId, 'word')`, `P(pauseId)`. Visual vocabulary and colour
meanings are in `../../STYLE.md`; the teaching contract is in `BRIEF.md`.

## Teaching brief (summary)

- **Central question:** the database said committed; after a crash and a failover the row is gone and its ID belongs to
  someone else. Why, and what would you change?
- **Learning goals:** why replicate and why it is not a backup; the leader/follower/log mechanism including new
  followers, catch-up and failover; predicting behaviour under sync, async and semi-sync when nodes fail; the three
  log formats and what each breaks or enables.
- **Misconceptions targeted:** "committed = safe everywhere" (s03k, s05); "replicas are backups" (s02h); "sync is just
  the safe setting" (s03f–i); "failover is safe because it's automatic" (s05); "a replica is a file copy" (s04b).
- **Pause and predict:** s03q (the synchronous follower goes quiet), s04q (what a returning follower says first), s05q
  (the fate of write 42), s06q (NOW() through statement replication). The duck appears for each, holding "?", and
  reacts after the answer. During the pause nothing moves that would hint at the answer.
- **Holds:** every demonstration line is followed by a 1.5–2 s hold in the script; the visual must use that time
  (a message finishes its hop, a card settles, a cursor stops).

## Recurring visual language

- The notebook: warm paper, faint grid, pencil margin. The cluster is drawn big: three nodes fill the frame.
- **Nodes** are named by machine, not by role, so the crown can move: `A`, `B`, `C` on their name tags. The **leader
  wears the gold crown** and has a gold rim; followers are plain. Down: greyed, light off, flame X. Lagging: a small
  dusk-blue clock.
- **Clients:** a laptop with `J` (Jo) at the left edge, a phone with `M` (Max) at the right edge.
- **Cards** (JetBrains Mono): row cards like `id 42 · jo`, log cards numbered `39 40 41 42`, position stamps like
  `LSN 41`. The changed card is coral while it is "a write"; it settles to ink when applied.
- **Envelopes:** a coral write envelope flies client → leader and leader → follower; a green tick comes back as the
  acknowledgement; a teal reply carries reads.
- **The log strip** (`logStrip()`): a horizontal strip of numbered cards under the leader; each follower has a cursor
  (its name letter on a small flag) marking the last entry it applied. The strip is the episode's throughline: it
  appears in s02, s04, s05 and s07.
- **Sequence diagram** (s03): lifelines `CLIENT · A (LEADER) · B · C`, time running down, arrows for messages.
- **Rubber duck** (`duck()`): only at the four predict pauses, bottom-right, holding a "?" card; after the answer it
  nods (s03q, s04q), winces (s05q), tilts its head at three clocks (s06q).
- **Labels** (Baloo 2 ExtraBold cards, top half, each on its spoken word): LEADER, FOLLOWER, REPLICATION LOG,
  NOT A BACKUP, SYNC, ASYNC, SEMI-SYNC, NOT DURABLE, SNAPSHOT, LOG POSITION, CAUGHT UP, FAILOVER, TIMEOUT,
  SPLIT BRAIN, STATEMENT, WAL, LOGICAL LOG, CDC.
- Colour meanings as in STYLE.md: gold leader, coral write, teal read/reply, green ack/safe, flame failure/lost,
  dusk-blue time/lag, rose pointer for "this one".

## Scenes

### s01 Hook: the row that was committed
Purpose: pose the puzzle with real objects in the first 15 s, before any vocabulary.
- Open on the notebook at night: the paper is dimmer, a small desk-lamp vignette; a clock card in the corner reads
  `02:00`. Three nodes `A` (crowned), `B`, `C`. Laptop `J` at the left.
- s01a "A client writes a row." A coral envelope flies J → A; a row card `id 42 · jo` appears on A. "committed" A
  sends a green tick back to J; J's screen shows a small green check. Hold (1.0).
- s01b "the database machine dies." A shudders, greys, light off, flame X; the crown drops onto the paper. The clock
  card reads `02:00:40`.
- s01c "back, on a different machine." The crown lifts and lands on B; B's light comes on gold. "Dashboards green."
  A small dashboard card with three green dots. "The on-call goes back to sleep." The lamp dims slightly.
- s01d "that row is gone." Pan down to B's row cards: `… 40 · 41`, no 42; a flame-outlined ghost where 42 should be.
  "its ID belongs to a different user's record." A new card `id 42 · max` slides in from phone `M` and lands on the
  ghost. Hold (2.0): this is the hook image.
- s01e "Nothing was deleted. No bug in the application." The app code card stays clean; no X anywhere. "working exactly
  as configured." A small config card with `sync: off` is pinned beside B, unread for now.
- s01f "say precisely why, and what you'd change." The camera eases out.
- s01title: painted title card "Leaders and Followers", subtitle "Single-leader replication", page turn into s02.

### s02 One leader, many copies
Purpose: the vocabulary and the write path, with the log strip introduced as the thing everything else hangs on.
- Daylight paper. Three plain nodes `A B C` in a row; no crown yet.
- s02a "the same data on several machines" Identical row-card stacks appear under each node; a thin network line links
  them.
- s02b On "latency" a map-like wash: a client near each node, short teal arrows. On "a machine failing" C greys briefly
  and the stacks on A and B stay; C recovers. On "share the read load" many small teal read arrows fan out from
  clients to all three nodes. Hold (1.5).
- s02c "If data never changed" the stacks freeze, ink only. "handling change" one coral card appears on A and the
  question is visible: how does it reach B and C? A rose pointer on the coral card.
- s02d "one replica in charge: the leader." The crown lands on A; gold rim. Label LEADER. "primary, or the source" two
  small pencil annotations under the label, then fade.
- s02e "Every write goes to the leader." Coral envelope J → A. "writes to its own disk" the card lands on A's stack with
  a small disk icon flash. "the other replicas: the followers." Label FOLLOWER over B and C.
- s02f "That stream is the replication log." The log strip draws itself under A: cards `1 2 3 4` with the coral write as
  card `4`. Label REPLICATION LOG. "applies every entry in the leader's order" copies of cards 1–4 travel along the
  strip to B and to C, staggered; each follower's cursor flag advances `1 → 4`. "Nothing skipped, nothing reordered."
  the cards arrive in order; hold (1.5) while the cursors settle.
- s02g "Reads can go anywhere" teal read arrows from M to C and from J to A, teal replies back. "Writes, only to the
  leader." A coral envelope from M heads for C, is turned away (a small painted "no" gesture, no X), and reroutes to
  A. Hold (1.5).
- s02h "copies are not backups." Label NOT A BACKUP. "Delete a row by mistake" a card on A is struck through in coral;
  "replicates just as faithfully" the strike-through travels down the strip and the same card is struck on B and C.
  Hold (1.5).
- s02i "Postgres, MySQL, Kafka, Raft-based systems" four small hand-lettered name cards appear and fade. "does the
  leader wait?" The camera pushes toward A; a pencil question mark hovers between A and B. Paper wipe to s03.

### s03 Does the leader wait?
Purpose: synchronous versus asynchronous as a timing picture; the first prediction; semi-synchronous; durability.
- A sequence diagram fills the frame: lifelines `CLIENT (J)`, `A ♛`, `B`, `C`; time runs down. A dusk-blue timeline
  rail on the left.
- s03a "A write arrives at the leader" a coral arrow J → A. "Time runs down the page." The rail ticks downward. Hold
  (1.5).
- s03b "With follower one, the leader is synchronous" label SYNC over B's lifeline. A coral arrow A → B; A's lifeline
  shows a waiting bracket; a green tick arrow B → A; only then a green tick A → J. The waiting bracket is the point:
  a rose pointer on it on "waits".
- s03c "With follower two, it's asynchronous" label ASYNC over C's lifeline. A coral arrow A → C leaves, and A's
  lifeline carries straight on; the arrow to C is still in flight when A's tick to J has already been sent. Hold (1.5)
  so both patterns can be compared side by side.
- s03d "Normally the gap is under a second." C's arrow lands quickly. "can fall minutes behind" a second write's arrow
  to C stretches down the page, and C grows a small dusk-blue clock. Hold (1.5).
- s03e "the write is on two machines" the row card is drawn on both A's and B's lifelines with a green tick each. "Lose
  the leader" A's lifeline greys with an X; B's card remains, highlighted.
- s03f "Follower one stops responding." B's lifeline fades to grey with a pencil "?" on it, no X (crash or network,
  unknown). "What happens to the next write?" A new coral arrow J → A arrives and stops at A.
- **s03q (5 s):** freeze. The duck appears bottom-right with "?". The new write's envelope sits at A; the waiting
  bracket is drawn but not resolved; nothing else moves.
- s03g "It blocks." The waiting bracket stretches down the whole remaining page; no tick to J; J's screen shows a
  spinner. "the whole database stops taking writes." Two more envelopes from M and J queue up at A. The duck nods.
  Hold (2.0).
- s03h "one synchronous follower, the rest asynchronous" cut back to the cluster: SYNC tag on B, ASYNC tag on C. "If it
  goes quiet" B greys. "an asynchronous one takes over the role" the SYNC tag slides from B to C; C's rim brightens.
- s03i "every confirmed write lives on at least two nodes" A and C each show the row card with a green tick. Label
  SEMI-SYNC. Hold (1.5).
- s03j "Fully asynchronous" both tags read ASYNC. "keeps taking writes even if every follower lags" clocks appear on B
  and C; A keeps ticking green to J regardless.
- s03k "lives on one disk" one row card on A only, coral, with no tick on B or C. "If the leader dies for good" A greys
  with an X and the card dissolves into a flame-outlined ghost. "Committed… Not durable." Label NOT DURABLE. Hold
  (2.0); the config card from s01 (`sync: off`) reappears briefly beside the ghost.

### s04 Joining late, catching up
Purpose: a replica is a snapshot plus a log position; a returning follower is the same mechanism; two operational catches.
- Cluster with A crowned, B, and an empty dotted outline where a third node will go. The log strip under A is long
  now: cards `… 118 119 120 121`.
- s04a "one added for read capacity, one replacing a dead machine" the dotted outline fills in as a fresh node `C`,
  light off, no cards. "How does a new one get a correct copy?" a pencil "?" over C.
- s04b "Not by copying the files." A naive copy: A's card stack is photographed page by page, but writes keep landing
  on A between pages (coral cards appear mid-copy); the copy that arrives at C is a jumble with cards from different
  moments, drawn slightly misaligned. "a state that never existed." A flame X over the jumble; it fades. Hold (1.5).
- s04c "take a consistent snapshot" the whole stack on A is captured in one frame, a camera-flash effect, into a
  single thick card labelled SNAPSHOT (label). "without locking it" writes keep landing on A during the flash. "Ship
  it to the new node." The snapshot card travels to C and unpacks into a stack.
- s04d "stamped with an exact position in the replication log" a small stamp `pos 119` on the snapshot card; a rose
  pointer links it to card `119` on the strip. Label LOG POSITION. "Postgres… MySQL…" two tiny pencil notes `LSN` and
  `binlog / GTID` beside the stamp. Hold (1.0).
- s04e "asks for everything after that position" C's cursor flag appears on the strip at `119`; cards `120 121 122`
  stream to C; the cursor advances. "it's caught up" the cursor reaches the head of the strip, level with A's; C's
  light turns on. Label CAUGHT UP. Hold (2.0) with the cursor arriving in the last second.
- s04f "a follower that was merely away" B's light goes off and its link to A cracks; the strip keeps growing on A
  (`123 … 140`) while B's cursor stays at `122`. A clock on B reads `3 h`. "What's the first thing it tells the
  leader?" B's light comes back on; a blank speech card from B to A.
- **s04q (4.5 s):** freeze. Duck with "?". The blank speech card hangs between B and A; B's cursor at `122` is
  visible but not pointed at.
- s04g "Its position." The speech card fills with `122`. "its own copy of the log on disk" a small local strip under B
  ending at `122`, with a disk icon. "asks for everything since, and catches up." Cards `123 … 140` stream to B; cursor
  advances to the head. Duck nods. Hold (1.5).
- s04h "Catch-up is heavy" the stream to B thickens; both A and B show a small dusk-blue load meter rising.
- s04i "the leader must still have that backlog" a pencil bracket around strip cards `123 … 140`. "keeps entries until
  every follower confirms them" the oldest cards get green ticks as both cursors pass them and are then torn off the
  strip. "Delete too early" a different take: the cards `123 … 130` are torn off while B is still dark; B returns, its
  cursor at `122` points at a gap. "rebuilt from a backup" a snapshot card arrives for B instead, with a weary tone to
  its motion. Hold (2.0).

### s05 When the leader dies
Purpose: failover as three steps, the puzzle resolved exactly, and the hazards around it.
- Night paper again, clock card `02:00`. A crowned, B and C followers; strip under A at `… 40 41 42`; B's cursor at
  `41`, C's at `39` (C wears a small clock). The `sync: off` config card is pinned beside A.
- s05a "The leader is gone." A greys, X, the crown drops to the paper. Hold (1.0).
- s05b "A follower must be promoted, clients repointed, the other followers switched over." Three quick pencil
  sketches in the margin: a crown, an arrow from J, an arrow between B and C. Label FAILOVER.
- s05c "One: decide the leader is dead." Small heartbeat pulses from B and C to A go unanswered; a dusk-blue timer
  card counts `… 28 29 30`; at 30 the X on A is inked firmly. Label TIMEOUT.
- s05d "Two: pick the new leader" B and C each raise a small vote card; "the follower with the most of the old leader's
  log" a rose pointer compares the cursors: B at `41`, C at `39`; the crown lands on B.
- s05e "Three: reconfigure." J's and M's arrows swing from A to B; C's link re-anchors to B. "If the old one returns"
  A's light flickers back on, still with a faint ghost crown. "made to step down" the ghost crown is rubbed out; A
  attaches to B as a follower. Hold (2.0).
- s05f "Now our puzzle." Push in on the strip. Card `42` sits on A's strip in coral with a green tick on A only; B's
  cursor at `41`. "gets promoted" the crown is on B. "What happens to forty-two?" A rose pointer on card 42.
- **s05q (5.5 s):** freeze. Duck with "?". Card 42 on A, B's strip ending at 41, both visible; the pointer leaves as the
  pause begins.
- s05g "It's dropped." Card 42 slides off A's strip and dissolves into a flame ghost. "already taking writes that may
  conflict" B's strip grows a new coral card `42'` (different content) then `43`. "discarded when it rejoins" A's local
  strip is trimmed to `41` and then copies B's cards. The duck winces.
- s05h "That's the lost row." The s01 image recurs: the ghost `id 42 · jo`. "one disk, and that disk died." A's disk
  icon with an X. Hold (1.5).
- s05i "auto-increment counter also stopped at forty-one" a counter card on B reads `next id: 42`. "the next insert
  gets ID forty-two again" phone M writes; card `id 42 · max` lands. "Inside the database that's fine" B's stack shows
  one 42, no conflict.
- s05j "anything outside that remembered it" a separate painted box labelled `cache` (a small Redis-like cylinder,
  no logo) still holds a card `42 → jo`. "a 2012 GitHub incident" a pencil date `2012` in the margin. "the two stores
  disagreed" the database says `42 → max`, the cache says `42 → jo`; a flame crack between them. "another user's private
  data" M's phone shows a card with J's initial. Hold (2.0).
- s05k "two nodes both believe they're leader" A's ghost crown comes back solid while B still wears one; two crowns
  in frame. Label SPLIT BRAIN. "Both take writes" coral envelopes land on both; the strips diverge. "shuts one down"
  a painted breaker switch over A; "shut down both" the switch trips both A and B dark. Hold (1.5).
- s05l "the timeout has no right value" the timer card again, with a slider. "Long" slider right: A dead, clients
  spin for a long time. "Short" slider left: A alive but with a load meter spiking; the X is inked anyway and the
  crown jumps to B unnecessarily; the whole cluster's load meters rise. Hold (1.5).
- s05m "promote the most up-to-date follower" the rose pointer settles on the follower whose cursor is at the head.
  "Seconds… days" two cursors: one a card behind, one far down the strip. Hold (2.0). Page turn.

### s06 What's in the log
Purpose: the three log formats as three kinds of card on the same strip, and why each breaks or enables something.
- The log strip is the whole frame: an empty strip under A, with B and C below waiting.
- s06a "what, exactly, goes in the log?" A pencil "?" on an empty log card.
- s06b "Option one: the statements." The card fills with a short SQL line in mono (≤ 4 lines). Label STATEMENT. "runs
  them as if a client had sent them" the card is copied to B and C, each of which "types" it into a small terminal.
- s06c "stamps a row with NOW." The card reads `INSERT … VALUES (NOW())`. "ships it." Copies fly to B and C.
- **s06q (5 s):** freeze. Duck with "?". The three copies sit on A, B, C; each node's small clock face is visible but
  blank.
- s06d "Each reads its own clock." Three clock faces resolve to three different times; three row cards with three
  different timestamps. The duck tilts its head. "NOW, RAND, triggers" three small pencil icons strike through. "in
  exactly the leader's order" two statement cards swap order on C and the resulting row card differs from B's. Hold
  (1.5).
- s06e "MySQL… switches to rows" the statement card morphs into a row card. Hold (1.5).
- s06f "Option two: ship the write-ahead log." The card becomes a strip of byte-looking marks with block numbers
  (`blk 8174: +4 bytes`). Label WAL. "the follower rebuilds identical files" B's and C's stacks are drawn as exact
  tracings of A's, with a small disk icon each.
- s06g "the bytes name disk blocks" rose pointer on the block number. "tied to the leader's storage engine, usually its
  exact version" version tags `v15` on all three; B's tag tries to change to `v16` and the link cracks. "Upgrades mean
  downtime." A small painted "closed" sign. Hold (1.5).
- s06h "Option three: a logical log, in rows." The card becomes a row record: `INSERT users {id:42, name:"jo"}`,
  then `DELETE users id=42`, then `UPDATE users id=42 {name:"jo m"}`, then a `COMMIT` card closing the group. Label
  LOGICAL LOG. One card per phrase, on its word.
- s06i "versions can differ" tags `v15` on A, `v16` on B, link intact. "other systems can consume it" the strip forks:
  one branch to the followers, another to three small painted boxes: a warehouse, a search index, a cache. Label CDC.
  Hold (2.0).

### s07 Recap
Purpose: answer the puzzle with the pieces now named; the one-line rule; the tease.
- Night paper, clock `02:00`; the s01 cluster.
- s07a "Back to two in the morning." The s01 opening frame.
- s07b "asynchronous" the ASYNC tags light up on B and C. "one disk" the single-disk card on A. "promoted a follower
  that never got the write" the crown on B, B's cursor at 41, the 42 ghost. "a cache outside the database" the cache
  box with `42 → jo`. Each callback is a quick push-in, one per phrase. Hold (1.5).
- s07c "Semi-synchronous replication" the SYNC tag goes on B; replay the write: envelope J → A → B, tick B → A, tick
  A → J; card 42 on both A and B with green ticks. "that follower is the one you promote" A dies, crown lands on B,
  card 42 is still there. "the counter never rewinds" B's counter card reads `next id: 43`. "writes stall whenever
  that follower goes quiet" B greys for a beat and J's spinner appears, then C takes the SYNC tag. Hold (1.5).
- s07d "one node orders the writes" crown; "followers replay the log" the strip with cursors; "a position in that log"
  the `pos` stamp, the `122` speech card, the cursor comparison from s05d, in a quick triptych. Hold (1.5).
- s07e "the leader is healthy, every follower alive" all three lights on, no X anywhere. "watches their own comment
  vanish" J posts a card, refreshes, and the card is not there; a small dusk-blue clock on the follower that served the
  read. "Replication lag." A pencil title in the margin: "Episode 2".
- s07end (3 s): slow ease out on the cluster; the duck is absent.
