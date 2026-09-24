// config.js: project settings. duration and audio come from the generated narration timeline (src/cues.js).
//   bpm: the gentle pulse that idles and pulse() follow. The score is composed at this tempo.
const PROJECT = { duration: CUES.duration, bpm: 84, offset: 0, audio: 'out/audio/mix.wav' };
