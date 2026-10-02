# Teaching brief: Episode 1, "Leaders and Followers"

Single-leader replication. Source: *Designing Data-Intensive Applications*, 2nd ed., ch. 6, from the chapter opening
through "Implementation of Replication Logs". Target length 10–11 minutes. Script: `../episode.txt`; shot plan:
`STORYBOARD.md`; verification: `QUIZ.md`.

**Central question.** The database said *committed*. The machine died, a failover ran, the service came back, and the
row is gone; by morning its ID belongs to someone else's record. Nothing was deleted and the application has no bug.
Why, and what would you change?

## Who is watching

Assume the viewer:

- Has used a database from application code: tables or documents, inserts and queries, primary keys, auto-increment
  IDs, the word "committed".
- Knows what a network request and a disk write are, and that either can be slow or fail.
- Has heard of "read replicas", "primary", "failover", but may not know what happens inside: no model of leaders,
  replication logs, snapshots, log positions or how a promotion works.
- Does not need (and the episode does not use) consensus algorithms, sharding, transactions or clocks beyond "a
  timeout".

Terms introduced once, in plain language, then used consistently: **replica, leader, follower, replication log,
synchronous / asynchronous / semi-synchronous, snapshot, log position, catch-up, failover, split brain,
statement-based, write-ahead log (WAL), logical log, change data capture.**

## After watching, the viewer can

1. **Explain** why systems replicate (latency, availability and durability, read throughput), that all the difficulty
   is in propagating *changes*, and that replication is not a backup.
2. **Describe the single-leader mechanism** end to end: writes to the leader only, local disk first, a replication log
   applied by followers in the leader's order, reads anywhere; how a new follower is built from a snapshot plus a log
   position; how a returning follower catches up from its own last position; the three steps of failover.
3. **Predict and defend** what happens under each configuration: a synchronous follower goes quiet (writes block),
   fully asynchronous and the leader dies (confirmed writes lost), a lagging follower is promoted (lost writes, reused
   IDs, inconsistency with systems outside the database), two leaders at once (split brain), a timeout that is too
   short or too long.
4. **Compare the three replication-log formats** (statements, WAL bytes, logical rows) and say which one breaks on
   nondeterminism, which one blocks zero-downtime upgrades, and which one feeds change data capture.

## Mastery checklist

A `/teach-me` session should not mark the episode done until every item below has been *demonstrated* (explained in
the viewer's own words, or predicted correctly on a fresh scenario), not just recalled.

### Pillar 1: the problem

- [ ] Gives the three reasons to replicate and can say which one a given deployment is buying (a read replica in
      another region buys latency and read throughput; a hot standby in the same zone buys availability).
- [ ] States the chapter's framing assumption: every replica holds the whole dataset (sharding is a separate problem).
- [ ] Explains why handling *changes* is the entire difficulty, and why a static dataset would be trivial.
- [ ] Explains why replication does not replace backups (a mistaken delete replicates too) and how the two cooperate
      (a consistent snapshot is both a backup and step one of a new follower; archived logs plus snapshots are a
      backup strategy).
- [ ] Can list what can go wrong in a replicated system at the level of this episode: a node is down, the network is
      interrupted, a follower lags, the leader dies with unreplicated writes, two nodes think they lead.

### Pillar 2: the mechanism

- [ ] Describes the write path: client → leader → leader's local storage → replication log → each follower applies in
      the leader's order; followers are read-only to clients; reads may go to any replica.
- [ ] Defines synchronous replication precisely: the leader waits for the follower's confirmation before reporting
      success to the client *and* before making the write visible to others. Defines asynchronous as send-and-continue.
- [ ] Defines semi-synchronous: exactly one synchronous follower, the rest asynchronous; if the synchronous one is
      slow or unavailable, an asynchronous one is made synchronous; the invariant is "every confirmed write is on at
      least two nodes".
- [ ] Walks through setting up a new follower without downtime: consistent snapshot (ideally without locking), copy,
      connect and request changes since the snapshot's exact log position, apply backlog, caught up. Can name the
      position in Postgres (log sequence number) and MySQL (binlog coordinates or GTIDs).
- [ ] Walks through catch-up recovery for a follower that was away: it keeps its own log on disk, knows the last
      transaction it applied, asks the leader for everything since, applies it, resumes streaming.
- [ ] Lists the three steps of failover (detect, choose, reconfigure) with the method for each: timeout on heartbeats;
      election by majority or appointment by a controller, preferring the most up-to-date replica; reroute writes and
      force the old leader to step down.
- [ ] Describes the three replication-log implementations: statement-based (ship SQL text, followers execute), WAL
      shipping (ship the storage engine's byte-level log, followers rebuild identical files; Postgres, Oracle), logical
      or row-based (insert = new row; delete = enough to identify the row; update = identity plus new values; a commit
      record per transaction; MySQL binlog, Postgres logical decoding).

### Pillar 3: trade-offs and edge cases

- [ ] Durability versus latency and availability: synchronous guarantees the write is on two machines but one quiet
      follower blocks all writes; fully asynchronous never blocks but a confirmed write may live on one disk and be
      lost if the leader dies unrecoverably. Can say why fully synchronous across all followers is impractical.
- [ ] Explains why normal lag is sub-second but unbounded (recovering follower, system near capacity, network trouble).
- [ ] Predicts the failover hazard with asynchronous replication: the promoted follower lacks the old leader's last
      writes; when the old leader rejoins, those writes are usually discarded; "committed" was not durable.
- [ ] Explains the GitHub incident chain: lagging follower promoted → auto-increment counter behind → primary keys
      reused → keys also used in Redis → MySQL and Redis inconsistent → private data shown to the wrong users. States
      the general lesson: discarding writes is most dangerous when systems outside the database already acted on them.
- [ ] Explains split brain (two nodes both believe they lead, both accept writes, nothing reconciles) and why the
      "shut one down" safety catch can shut down both or arrive too late; knows the term *fencing*.
- [ ] Argues both sides of the timeout: longer means slower recovery; shorter means spurious failovers from load spikes
      or packet delays, which make a struggling system worse. Knows why some teams keep failover manual.
- [ ] States the one rule: promote the most up-to-date follower (the synchronous one if there is one; otherwise the
      highest log position). Seconds of loss may be tolerable; days is catastrophic.
- [ ] Explains the leader's log-retention dilemma: keep the log for an absent follower (disk risk) or delete it (that
      follower must be rebuilt from a backup). Knows catch-up loads both leader and follower.
- [ ] Predicts what statement-based replication does with NOW() or RAND() (each replica computes its own value), and
      lists the other breakers: auto-increment and data-dependent statements needing identical order, side-effecting
      triggers/procedures. Knows the workaround (leader substitutes fixed values when logging) and MySQL's behaviour
      (statement-based before 5.1; now switches to row-based on nondeterminism).
- [ ] Explains why WAL shipping usually forbids mixed versions (bytes describe disk blocks; coupled to the storage
      engine) and therefore blocks the upgrade-followers-then-fail-over trick, while a logical log allows it.
- [ ] Explains change data capture as a consequence of a readable logical log (feeding warehouses, indexes, caches).

## Misconceptions to correct

| Misconception | Correction | Where in the episode |
|---|---|---|
| "Committed means the write is safe on all replicas." | Committed means the leader (and any *synchronous* follower) has it. With asynchronous followers it may exist on one disk. | s03k, s05f–h, s07b |
| "We have replicas, so we have backups." | Every change, including a mistaken delete, replicates. Backups are old snapshots; replication is the live stream. | s02h |
| "Synchronous is simply the safe setting." | It trades availability: one unresponsive synchronous follower halts all writes. Semi-synchronous is the usual compromise. | s03f–i |
| "Failover is automatic, so it's safe." | Automatic failover can lose confirmed writes, reuse IDs, and produce split brain; detection is a guess based on a timeout. | s05 throughout |
| "A new replica is a file copy of the leader." | A live copy is inconsistent; a replica needs a consistent snapshot tied to a log position, then the backlog. | s04b–e |
| "Shipping the SQL is a fine way to replicate." | Nondeterministic functions, ordering-dependent statements and side effects diverge across replicas. | s06c–e |

## From the 2nd edition: kept and cut

Kept, because it earns its place in ~10 minutes:

- **Backups versus replication** (new section): one line in s02 as a misconception, expanded in the checklist and quiz.
- **The GitHub failover incident** detail (auto-increment counter, Redis): it is the second half of the opening puzzle.
- **Raft-based systems** named once as sharing the single-leader shape (CockroachDB, TiDB, etcd in the quiz only).

Cut from the episode (available for a `/teach-me` session to mention, and listed so nobody thinks they were missed):

- **"Databases Backed by Object Storage"** sidebar (cost, latency, conditional writes for leadership, zero-disk
  architectures, WarpStream/SlateDB/Neon). Interesting but about storage architecture, not the replication mechanism;
  a candidate for a bonus short later in the series.
- **Archiving the replication log to an object store** with periodic snapshots as a backup and new-follower source
  (WAL-G, Litestream). Quiz model answer only.
- **Majority-quorum synchronous replication** (e.g. three of five including the leader). Deferred to episode 4, where
  quorums are the main topic.
- **Percona XtraBackup**, **VoltDB's deterministic transactions**, the link from statement replication to **state
  machine replication / event sourcing**, and the **master–slave terminology** note.
- **Fencing** by name (quiz only; the mechanism is covered as "shut down one of two leaders").
- Pointers to chapters 7, 9, 10 (sharding, faults, consensus).

## Notes for the `/teach-me` session

- Teach in the episode's order: the puzzle, then pillar 1, pillar 2, pillar 3, then re-solve the puzzle with the viewer.
- The strongest signals of mastery are the predictions: the blocked write (s03q), the returning follower's first
  message (s04q), the fate of write 42 (s05q), the NOW() divergence (s06q). Re-ask each with changed numbers.
- Do not accept "sync is safer" or "async is faster" without the mechanism behind it (what the leader waits for).
- If the viewer proposes a fix for the puzzle, it must be one the chapter supports: semi-synchronous replication and
  promoting the synchronous follower; otherwise promoting the follower with the highest log position.
