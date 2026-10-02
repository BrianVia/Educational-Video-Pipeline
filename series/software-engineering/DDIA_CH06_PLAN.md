# DDIA 2e, chapter 6 "Replication", as four episodes

Painted explainers for working engineers, in the style of `STYLE.md`. Each episode opens on a concrete failure, builds
the mechanism that explains it, and ships with a mastery checklist (`docs/BRIEF.md`) and a quiz (`docs/QUIZ.md`) so a
`/teach-me` session can verify understanding afterwards. The chapter's own order is kept: it moves from the simplest
model to the least constrained one, and each section's anomalies motivate the next.

| # | Folder | Title | Chapter sections | Target |
|---|---|---|---|---|
| 1 | `01-leaders-and-followers` | Leaders and Followers | opening; Backups and Replication; Single-Leader Replication through Implementation of Replication Logs | 10–11 min |
| 2 | `02-replication-lag` | Replication Lag | Problems with Replication Lag; Regions and Availability Zones; Solutions for Replication Lag | 8–9 min |
| 3 | `03-many-leaders` | Many Leaders | Multi-Leader Replication, incl. Sync Engines and Local-First Software; Dealing with Conflicting Writes | 11–12 min |
| 4 | `04-no-leader` | No Leader at All | Leaderless Replication through Version vectors; Summary | 11–12 min |

Why this split and not another: the chapter's four big headings map cleanly onto four questions (who orders the
writes; what a reader sees while copies disagree; what happens when two places order writes; what happens when nobody
does). "Detecting Concurrent Writes" stays with leaderless replication as in the chapter, because the version-number
algorithm is easiest to show on a leaderless cart; episode 3 previews only the definition of "concurrent" it needs.
Episode 3 is the densest; if it runs past 12 minutes in script, split sync engines and conflict resolution into 3a/3b
rather than trimming the conflict demonstrations.

Threads that run through all four: the same three-node cluster on the same notebook; the crown as the only marker of
leadership (absent in episode 4); the log strip with cursors (episode 1, 2) giving way to version-stamped cards
(episode 3, 4); the rubber duck at every predict moment; the word "committed" and what it actually promises in each
model.

---

## Episode 1: Leaders and Followers

**Central question.** The database said committed. The machine died, a failover ran, the service came back, the row is
gone and by morning its ID belongs to someone else's record. Why, and what would you change?

**Learning goals.** After watching, the viewer can:
1. Explain why systems replicate (latency, availability and durability, read throughput), why all the difficulty is in
   propagating changes, and why replication is not a backup.
2. Describe the single-leader mechanism end to end: writes to the leader only, replication log applied in order by
   followers, reads anywhere; a new follower from a consistent snapshot plus a log position; catch-up recovery from a
   follower's own last position; the three steps of failover.
3. Predict behaviour under synchronous, asynchronous and semi-synchronous replication when a follower goes quiet or
   the leader dies, including lost confirmed writes, reused auto-increment keys, split brain and timeout trade-offs.
4. Compare statement-based, WAL-shipping and logical-log replication: which breaks on nondeterminism, which blocks
   zero-downtime upgrades, which enables change data capture.

**Prerequisites.** Has used a database; knows what a network request and a disk write are. No replication internals.

**Likeliest misconceptions.** (1) "Committed means the write is safe on every replica": with asynchronous followers it
may be on one disk. (2) "Synchronous is simply the safe setting": one unresponsive synchronous follower halts all
writes, which is why semi-synchronous exists. (Also addressed: "replicas are backups", "failover is safe because it is
automatic", "a replica is a file copy".)

**Demonstrations.** The 2 a.m. write-ack-crash-promote sequence with a flame ghost where row 42 was; the log strip
with per-follower cursors, introduced on the first write and reused everywhere; a sequence diagram with lifelines
showing the leader's waiting bracket (sync) versus send-and-continue (async); the synchronous follower going grey and
the write queue piling up; a naive file copy producing a jumbled stack versus a snapshot card stamped with a log
position; a returning follower's speech card saying only its position; the timeout counter inking the X; comparing
cursors to choose the new leader; the counter card `next id: 42` and an external cache that still says `42 → jo`;
two crowns for split brain; three log-card formats on the same strip (SQL text, block bytes, row records) and the CDC
fork.

**Pause-and-predict.** (1) The synchronous follower stops responding; what happens to the next write? (blocks.)
(2) A follower back after three hours; what is the first thing it tells the leader? (its log position.) (3) Async; the
leader confirmed write 42 and died; the follower at 41 is promoted; what happens to 42? (discarded.) (4) Statement-based
replication ships `INSERT … NOW()`; what do three followers store? (three different times.)

**Target length.** 10–11 minutes; script is ~1,490 spoken words plus ~97 s of pauses. Script, brief, quiz and storyboard
are in `01-leaders-and-followers/`.

---

## Episode 2: Replication Lag

**Central question.** Every node is healthy and the leader is fine. A user posts a comment, refreshes, and it is gone;
refreshes again and it is back. What guarantee was missing, and which one would you add?

**Learning goals.** After watching, the viewer can:
1. Explain the read-scaling architecture (many asynchronous followers serving reads), why it must be asynchronous, and
   what eventual consistency does and does not promise (no bound on "eventually"; lag is usually sub-second but can be
   minutes under load or network trouble; it is not a NoSQL-only property).
2. Recognise the three anomalies and name the guarantee that prevents each: a user not seeing their own write
   (read-after-write / read-your-writes), time going backwards across refreshes (monotonic reads), an answer appearing
   before its question (consistent prefix reads).
3. Design the fixes and say what each costs: read the user's own data from the leader or a synchronous follower; route
   all reads to the leader for a minute after a write; refuse followers more than a minute behind; have the client
   remember the log position (or timestamp) of its last write and require a replica at least that fresh; pin a user to
   one replica by hashing the user ID; keep causally related writes on one shard. Cross-device and multi-region
   complications: centralised metadata, routing all of a user's devices to the leader's region.
4. Defend the architectural choice: handle lag in application code (complex, easy to get wrong) versus pick a database
   with strong consistency and transactions (NewSQL); and why weaker models are still chosen (resilience to network
   interruptions, lower overhead). Define region and availability zone and what multi-zone does and does not protect.

**Prerequisites.** Episode 1: asynchronous followers, the log position.

**Likeliest misconceptions.** (1) "Eventual consistency means consistent within some small bound": there is no bound.
(2) "If my write succeeded, any replica I read next will show it": only the leader or a synchronous follower is
guaranteed to, unless the system enforces read-after-write.

**Demonstrations.** Dusk-blue lag meters on each follower driven by load; the write-then-read sequence diagram where the
read lands on a lagging follower (the comment card absent); two refreshes routed to two followers so the card appears
then vanishes (hash-pinned routing fixes it, with the fallback when that replica dies); a question card and its answer
card on two shards arriving in the wrong order for an observer; the client's "last write at position 1,204" card held
up against a follower at 1,190 (wait, or go elsewhere); a wall-clock timestamp drifting versus a log position.

**Pause-and-predict.** (1) Comment posted; refresh hits a follower 3 s behind; what does the user see? (nothing, as if
lost.) (2) Same user, two refreshes: random routing versus hash-pinned; which can show then hide the comment?
(random.) (3) The client remembers position 1,204; the chosen follower is at 1,190; what should the system do? (wait
for it to catch up, or serve the read from another replica that is at least at 1,204.) (4) The reply arrives before
the question; which guarantee is violated and how do you prevent it on a sharded database? (consistent prefix;
causally related writes to the same shard, or track causal dependencies.)

**Target length.** 8–9 minutes.

---

## Episode 3: Many Leaders

**Central question.** Two people edit the same wiki title on two laptops in two offices, both offline. Both get
"saved". When the laptops reconnect, who is right, and who decides?

**Learning goals.** After watching, the viewer can:
1. Explain when multi-leader replication is used (one leader per region; every device of an offline-capable app;
   every browser tab in a real-time collaborative app) and why synchronous multi-leader collapses into single-leader.
2. Compare single-leader and multi-leader across regions on write latency, regional outage tolerance, tolerance of
   inter-region network trouble, and consistency (multi-leader cannot enforce uniqueness or non-negative balances),
   plus the retrofit pitfalls (auto-increment keys, triggers, constraints).
3. Describe topologies (all-to-all, circular, star/tree), loop prevention by tagging writes with the node IDs they
   passed through, the single-point-of-failure problem of ring and star, and the overtaking problem of all-to-all
   (an update arriving before its insert), including why timestamps alone cannot order them.
4. Explain sync engines, offline-first and local-first software, and choose a conflict strategy with its cost:
   avoidance (home region per record, odd/even ID ranges) and why it breaks when the designated leader changes; last
   write wins (a random loser is silently dropped; sensitive to clock skew); siblings and manual merge (CouchDB; the
   shopping-cart union anomaly where deleted items return; merges that themselves conflict); automatic merge with
   strong eventual consistency (text, lists, counters, maps; CRDTs versus OT on "ice" → "nice!"); conflicts that are
   not field collisions (overlapping room bookings).

**Prerequisites.** Episode 1 (leaders, replication log), episode 2 (consistent prefix, causality).

**Likeliest misconceptions.** (1) "Last write wins keeps the latest write": for concurrent writes "latest" is undefined,
so one is chosen effectively at random and the other is lost. (2) "Concurrent means at the same instant": two writes
are concurrent when neither knew about the other, whatever the clock says, which is why offline edits hours apart
still conflict.

**Demonstrations.** Two watercolour regions, each with a crowned node and a follower, and the inter-region link
drawn long; a laptop whose link cracks and which keeps accepting coral writes anyway; a write carrying a passport of
node-ID stamps travelling a ring and being refused at a node already stamped; an insert on a slow link overtaken by its
update on a fast link; the wiki title `A → B` and `A → C` cards meeting with timestamps; the cart siblings
`{soap, book}` and `{soap, dvd}` merged by union and the removed items reappearing; "ice" on two replicas becoming
"nice" and "ice!", merged by index transformation and by character IDs; the booking calendar with two overlapping
reservations that each saw an empty slot.

**Pause-and-predict.** (1) A ring of four leaders loses one node; which pairs stop hearing each other? (everyone
downstream of the gap, until reconfigured.) (2) LWW with wall clocks; user 1's clock is three minutes fast; user 2
writes genuinely later; whose value survives? (user 1's, wrongly.) (3) Cart siblings merged by set union after each
device removed an item; what is in the cart? (both removed items are back.) (4) Two replicas start from "ice", one
prepends "n", the other appends "!"; apply the second operation by its original index on the first replica; what
string results? ("nic!e", which is why OT transforms the index and CRDTs use IDs.)

**Target length.** 11–12 minutes (the longest; see the split note above).

---

## Episode 4: No Leader at All

**Central question.** Three replicas, no leader. One is rebooting; a write still succeeds. Later a read lands on the
rebooted node. How does the client know its answer is stale, and what does it do about it?

**Learning goals.** After watching, the viewer can:
1. Describe Dynamo-style replication: writes and reads sent to all n replicas in parallel (directly or via a
   coordinator that imposes no order); values tagged with version numbers so the client keeps the newest; the three
   catch-up mechanisms (read repair, hinted handoff, anti-entropy) and what each does and does not cover. Know that
   DynamoDB is not Dynamo-style.
2. Derive the quorum condition w + r > n from overlap, choose w and r for a workload (e.g. w = n, r = 1 for
   read-heavy and its cost), state how many failures each configuration tolerates, and explain sloppy quorums and
   consistency level ANY.
3. List why a quorum is not a hard guarantee (restore from a stale replica, rebalancing, reads concurrent with writes,
   partial write failures that are not rolled back, wall-clock LWW dropping writes, concurrent writes) and why
   staleness is hard to monitor without a log; compare single-leader and leaderless on tail latency, gray failures,
   failover avoidance and quorum size, and multi-region operation.
4. Define happens-before and concurrency (neither knows about the other; time is irrelevant), run the single-replica
   version-number algorithm on the shopping cart (read before write, siblings, what gets overwritten), and explain why
   multiple replicas need a version vector (one counter per replica, sent to clients and back; safe to read from one
   replica and write to another).

**Prerequisites.** Episode 1 (log positions, why single-leader has failover), episode 3 (conflicts, LWW, CRDTs, the
definition of concurrent).

**Likeliest misconceptions.** (1) "w + r > n guarantees every read returns the latest write": it raises the
probability, with a list of edge cases where it fails. (2) "Leaderless means no coordination problems": concurrent
writes still conflict and must be detected with version vectors and resolved with LWW, merging or CRDTs.

**Demonstrations.** Three uncrowned nodes; a write fanning out with two green ticks and one grey miss; a read fanning
out and returning cards stamped `v6` and `v7`, the client keeping `v7` and writing it back to the stale node (read
repair); hints as sticky notes held by a neighbour and handed over on return; an anti-entropy sweep comparing stacks in
no particular order; the five-node overlap picture with a write set of three and a read set of three sharing at least
one node; a "rogue's gallery" of the quorum edge cases, one card each; two clients adding to a cart with version
numbers, siblings kept and overwritten step by step, ending with the causal graph; the per-replica counters forming a
version vector.

**Pause-and-predict.** (1) n = 3, w = 1, r = 1; can a read miss the latest successful write? (yes: no overlap.)
(2) n = 5, w = 3, r = 3; how many nodes can be down and writes still succeed? (two.) (3) The server holds `v3
[milk, flour]` and `v2 [eggs]`; a client writes `[eggs, milk, ham]` citing version 2; what remains? (`v3 [milk, flour]`
and `v4 [eggs, milk, ham]` as siblings.) (4) A write arrives with no version number; what does it overwrite? (nothing;
it becomes a sibling of everything.)

**Target length.** 11–12 minutes.
