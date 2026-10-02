# Quiz: Episode 1, "Leaders and Followers"

> **For a Claude session:** run `/teach-me` with this file. Teach from `BRIEF.md` (the mastery checklist is the
> contract), then quiz with the questions below until **every checklist item has been demonstrated**, not merely
> recalled. Accept an answer only if it includes the mechanism (what the leader waits for, what the follower knows,
> what the log position is for). When an answer is partial, teach the gap and re-ask with changed numbers or a new
> scenario rather than repeating the same question. Pillars: **P1** the problem, **P2** the mechanism, **P3** trade-offs
> and edge cases. Question types: recall, explain why, predict, scenario.

Source: *DDIA* 2nd ed., ch. 6, opening through "Implementation of Replication Logs". Model answers are in our own
words and cover what a complete answer must contain; they are not scripts to match verbatim.

---

### Q1 (P1, recall). Why replicate at all?

Name the three reasons the chapter gives for keeping copies of data on several machines, and the simplifying
assumption the chapter makes about the dataset.

**Model answer.** (1) Latency: keep data geographically near users. (2) Availability and durability: keep the system
working, and keep the data, when some machines fail. (3) Read throughput: more machines can serve read queries.
Assumption: each replica holds the entire dataset; splitting a dataset that is too big for one machine (sharding) is
the next chapter's problem. Bonus: if the data never changed you would copy it once; all the difficulty is in
propagating changes.

### Q2 (P1, explain why). "We run three replicas, so we don't need backups."

Why is this wrong, and in what ways do replication and backups actually help each other?

**Model answer.** Replication propagates every change, including a mistaken delete, to all replicas, usually within a
second; it cannot take you to an earlier state. A backup is an old snapshot, which is exactly what you need to undo a
deletion. They cooperate in both directions: taking a consistent snapshot (the backup mechanism) is step one of
building a new follower, and archiving the replication log alongside periodic snapshots is itself a backup and
disaster-recovery strategy (tools such as WAL-G for Postgres/MySQL/SQL Server, Litestream for SQLite). Some databases
keep internal immutable snapshots, but for large data it is cheaper to put old versions in an object store.

### Q3 (P2, recall). The single-leader write path.

In single-leader replication: who accepts writes, what does the leader do first, how do followers receive changes, what
ordering rule do they obey, and where can reads go?

**Model answer.** Only the leader (primary, source) accepts writes. It writes to its own local storage first, then sends
the change to all followers as part of the replication log (change stream). Each follower takes that log and applies
every entry in the same order the leader processed them. Reads may go to the leader or any follower; followers are
read-only from a client's point of view. If the database is sharded, each shard has one leader. Used by Postgres,
MySQL, Oracle Data Guard, SQL Server Always On, MongoDB, DynamoDB, Kafka, DRBD, and Raft-based systems such as
CockroachDB, TiDB and etcd.

### Q4 (P2, explain why). Synchronous versus asynchronous, precisely.

Define each in terms of what the leader waits for. What two things does a synchronous leader hold back until the
follower confirms? How large is replication lag normally, and what can make it large?

**Model answer.** Synchronous: the leader sends the change and waits for the follower's confirmation that it received
the write before (a) reporting success to the client and (b) making the write visible to other clients. Asynchronous
(non-blocking): the leader sends the change and continues without waiting. Lag is normally under a second but there is
no guarantee; a follower recovering from a failure, a system running near capacity, or network problems between nodes
can push it to minutes or more.

### Q5 (P3, predict). The synchronous follower goes quiet.

Cluster: one leader, one synchronous follower, two asynchronous followers. Someone unplugs the synchronous follower's
network cable. Predict what happens to writes over the next minute (a) in a naive synchronous setup and (b) in a
semi-synchronous setup. Then explain why nobody makes every follower synchronous.

**Model answer.** (a) Writes block: the leader cannot confirm any write until its synchronous follower responds, and
it cannot tell a crash from a network fault. One quiet node halts the whole database for writes. (b) Semi-synchronous:
when the synchronous follower is unavailable or slow, one of the asynchronous followers is made synchronous; writes
resume and the invariant holds that every confirmed write is on at least two nodes (leader plus one synchronous
follower). All-synchronous is impracticable because any single node outage would stop the system, and the more nodes
there are, the more likely one is down. (Some systems instead wait for a majority, e.g. three of five including the
leader; that is a quorum, episode 4.)

### Q6 (P2, scenario). Add a follower to a busy production database with no downtime.

A colleague proposes rsync-ing the leader's data directory to the new machine and starting it as a follower. Explain
why that fails, give the correct procedure, and name what ties the snapshot to the replication log in Postgres and in
MySQL.

**Model answer.** Clients write continuously, so a plain file copy sees different files at different moments; the
result is not a state the database was ever in and may not make sense. Locking the database for writes would make the
files consistent but sacrifices availability. Procedure: (1) take a consistent snapshot of the leader, ideally without
locking (the same feature backups use; some databases need a third-party tool such as Percona XtraBackup for MySQL);
(2) copy the snapshot to the new node; (3) the follower connects to the leader and requests all changes since the
snapshot, which requires the snapshot to be associated with an exact position in the replication log: Postgres's log
sequence number (LSN), MySQL's binlog coordinates or global transaction identifiers (GTIDs); (4) once the backlog is
applied the follower is caught up and keeps consuming the stream. The snapshot and log can also come from an
object-store archive. The practical steps vary a lot between databases, from fully automated to a manual multi-step
procedure.

### Q7 (P2, scenario). A follower was offline for three hours.

Walk through how it catches up: what it knows when it restarts, what it asks the leader for, what load this creates,
and what could make catch-up from the log impossible.

**Model answer.** Each follower keeps its own log of the changes it received on local disk, so after a restart (or a
network interruption) it knows the last transaction it applied. It reconnects to the leader and requests every change
since that position, applies them, and is then caught up and resumes streaming. Load: three hours of a high write rate
is a large backlog, and both the leader (sending) and the follower (applying) are under heavy load while it drains.
Impossible if the leader no longer has those entries: the leader may delete its log once all followers have confirmed
it, so with a long-absent follower it must choose between retaining the log (risking running out of disk) and deleting
it (the follower then cannot recover from the log and must be restored from a backup).

### Q8 (P2, recall). The three steps of automatic failover.

List them, and for each give the method used and its hard part. What is different about planned maintenance?

**Model answer.** (1) Determine that the leader has failed: crashes, power loss and network faults all look the same
from outside, so there is no foolproof detector; nodes exchange heartbeats and a leader that stays silent past a
timeout (say 30 s) is assumed dead. (2) Choose a new leader: either an election among the remaining replicas or
appointment by a previously established controller node; the best candidate is the replica with the most up-to-date
copy of the old leader's changes; getting everyone to agree is a consensus problem (chapter 10). (3) Reconfigure:
clients must send writes to the new leader, the other followers must consume from it, and if the old leader comes back
it must be made to recognise that it is now a follower, since it may still believe it is the leader. Planned
maintenance is different: the leader can perform a safe handoff before shutting down, so no timeout is involved.

### Q9 (P3, predict). The fate of write 42.

Asynchronous replication. The leader confirms write 42 to client A, then crashes. The most up-to-date follower holds up
to write 41 and is promoted. Ten minutes later the old leader reboots, still holding write 42. Predict what happens to
write 42, explain why the system cannot simply apply it, and say whether 42 was durable. What configuration would have
saved it?

**Model answer.** Write 42 is most commonly discarded. The new leader never received it and has been accepting writes
for ten minutes that may conflict with it, and single-leader replication has no conflict-resolution process; the
simplest consistent choice is to drop the old leader's unreplicated writes and have it rejoin as a follower of the new
leader. So a write the client was told was committed turns out not to have been durable: "committed" meant "on the old
leader's disk", one machine. With semi-synchronous replication the synchronous follower would already have had 42
before the client heard success, and that follower is the one to promote. With asynchronous replication the best you
can do is promote the follower with the highest log position to minimise the loss.

### Q10 (P3, explain why). The GitHub incident.

Explain the chain of events from "a lagging follower was promoted" to "users saw other users' private data", and state
the general lesson.

**Model answer.** An out-of-date MySQL follower was promoted to leader. Its auto-increment counter was behind the old
leader's, so it assigned primary keys that the old leader had already handed out (to rows that were now lost). Those
same keys were also used in a Redis store, so after the reuse MySQL and Redis disagreed about which record a key
referred to, and some users were shown private data belonging to other users. Lesson: discarding writes is especially
dangerous when other storage systems outside the database must stay coordinated with its contents; inside a single
database, key reuse after lost writes is merely confusing, but any external system that remembered the old meaning
turns it into corruption.

### Q11 (P3, explain why). Split brain.

What is it, why is it dangerous, what safety catch do some systems add, and how can that catch itself go wrong? What is
the general term for limiting or shutting down a deposed leader?

**Model answer.** In certain fault scenarios two nodes both believe they are the leader. If both accept writes and there
is no conflict-resolution process, data is likely to be lost or corrupted. Safety catch: shut down one node when two
leaders are detected. If it is not carefully designed, both nodes get shut down; and detection may come only after
data has already been corrupted. Limiting or shutting down old leaders is called fencing (covered under distributed
locks and leases in chapter 9).

### Q12 (P3, scenario). Tune the failover timeout.

Your cluster declares the leader dead after 30 s without a heartbeat. One engineer wants 5 s, another wants 90 s. Argue
for each, name the failure mode of each, and say why some teams refuse automatic failover altogether.

**Model answer.** 5 s: faster recovery when the leader really has died, so less write unavailability. Failure mode: a
temporary load spike or delayed packets can exceed 5 s and trigger a failover that was not needed, on a system that is
already struggling, which tends to make things worse (and each failover carries the lost-write and split-brain risks).
90 s: far fewer spurious failovers. Failure mode: every real leader failure costs at least 90 s of write unavailability.
There is no universally right value, and the surrounding problems (lost writes, split brain, fencing) have no easy
solutions, which is why some operations teams keep failover manual even when the software could do it automatically.

### Q13 (P3, predict). Statement-based replication meets NOW().

The leader logs and ships the statement `INSERT INTO events (at) VALUES (NOW())` to three followers. Predict what the
replicas store. List two other ways statement-based replication breaks, the workaround, and what MySQL does today.

**Model answer.** Each follower executes the statement itself, so each evaluates NOW() on its own clock: three
replicas, three different timestamps for the same row. The replicas have diverged. Other breakers: RAND(); statements
that use an auto-incrementing column or depend on existing data (UPDATE … WHERE …) must execute in exactly the same
order on every replica, which is limiting when transactions run concurrently; triggers, stored procedures and
user-defined functions with side effects produce different effects on each replica unless they are fully
deterministic. Workaround: the leader replaces nondeterministic calls with fixed values when it logs the statement.
MySQL used statement-based replication before 5.1 and now switches to row-based replication whenever a statement is
nondeterministic; VoltDB keeps statement-based replication by requiring transactions to be deterministic.

### Q14 (P2/P3, explain why). WAL shipping versus a logical log.

Compare the two: what is in each log, which databases use each, why one of them usually prevents zero-downtime upgrades,
and what the other enables beyond replication.

**Model answer.** WAL shipping sends the storage engine's write-ahead log, which already exists for crash recovery; it
describes which bytes changed in which disk blocks, and a follower replaying it builds byte-identical files. Used by
Postgres and Oracle. Because it is coupled to the storage engine's on-disk format, leader and followers usually cannot
run different software versions, so you cannot upgrade the followers first and then fail over to one of them; upgrades
need downtime. A logical (row-based) log is a separate format at row granularity: an insert carries all new column
values; a delete carries enough to identify the row (the primary key, or all old columns if there is none); an update
carries the row's identity plus the new or changed values; a transaction's records are followed by a commit record.
MySQL's binlog in row mode (kept alongside the WAL) and Postgres's logical decoding of its WAL are examples. Being
decoupled, it can stay backward compatible, so mixed versions and near-zero-downtime upgrades are possible; and
being readable by other programs, it can be shipped to a data warehouse, a search index or a cache, which is change
data capture (chapter 12).
