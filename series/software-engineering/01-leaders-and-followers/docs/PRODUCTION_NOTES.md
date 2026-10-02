# Production notes: "Leaders and Followers" (software-engineering 01)

## At a glance

- **Audience:** working software engineers. **Source:** *Designing Data-Intensive Applications*, 2nd ed., ch. 6
  "Replication" (Kleppmann & Riccomini), the owner's purchased copy (`library/`, never committed). Narration, diagrams
  and quiz are in our own words; no passages or figures reproduced. For personal study; not for publication.
- **Covers:** why replicate; leader and followers; synchronous, semi-synchronous and asynchronous replication; adding
  a follower (snapshot + log position) and catch-up recovery; failover and its hazards (lost writes, ID reuse with an
  outside store, split brain, the timeout); replication-log formats (statements, WAL shipping, logical/CDC).
- **Plan:** chapter 6 in four episodes (`../DDIA_CH06_PLAN.md`); this is part 1.
- **Teaching shape:** `docs/BRIEF.md` (goals, 23-item mastery checklist, misconceptions), `docs/QUIZ.md` (14 questions
  with model answers; run `/teach-me` with it after watching). Four pause-and-predict moments, marked by the duck.
- **Runtime:** ~12:13. 1920×1080, 24 fps, H.264 + AAC, English caption track in the MP4, SRT/VTT alongside.

## Versions

- **v1:** first cut. Narrator Jessica Anne Bogart (Voice Library) on `eleven_v4`.

## Pipeline notes

- The systems-diagram kit (`src/systems.js`, `docs/SYSTEMS_API.md`) was built for this series: notebook backdrop,
  nodes with a crown for the leader, clients, links and partitions, message packets, data/code cards, log strips with
  follower cursors, sequence diagrams, the rubber duck.
- Seven scenes painted in parallel by four agents in worktrees, each reviewed on its own frames, then reviewed again
  after merging (a row-stack text jumble in s02 was fixed).
- Narration recorded first on v3, then re-recorded on v4 when it became available: v4's word timings are ~3× tighter.
- Score composed in two parts (the API caps a composition at 10 minutes) and stretched per scene to the v4 timing.
- Effects levelled to the same loudness before mixing, after one effect matched the voice in level.

## Verification

- Narration: speech-to-text matches the script (8 differences, all spelling-level: "twenty twelve", "rights" for
  "writes"); heard word times sit a median 0.04 s from the animation cues (95% within 0.14 s, worst 0.6 s).
- Mix: −16.1 LUFS; no 0.2 s window of loud speech has an effect within 8 dB of it.
- Score: speech-to-text finds no vocals.
- Frames: see the final review in the session; contact sheets of every scene at its key words were inspected.
- **Not checked:** nobody has listened to it or watched it in real time; Claude can't hear.

## Known limitations

- 12:13 is slightly over the series' 8–12 minute target (v4 reads a little slower than v3).
- Some kit text (log-strip badge numbers, cursor names) is small; fine at 1080p, small on a phone.
- The score was composed for the v3 timing and time-stretched a few percent to fit v4.

## Attribution

- Source book: *Designing Data-Intensive Applications*, 2nd ed., Martin Kleppmann & Chris Riccomini (O'Reilly).
- Narration, effects and score: ElevenLabs (Creator plan). Fonts: Baloo 2 and JetBrains Mono (SIL OFL 1.1).
- Engine adapted from ClaudeAnimationBase by John Heibel (MIT).
