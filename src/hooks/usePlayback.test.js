import { describe, expect, it } from 'vitest';
import { initialPlaybackState, playbackReducer } from './usePlayback';

const frames = [{ id: 0 }, { id: 1 }, { id: 2 }];

describe('playbackReducer', () => {
  it('ignores stale timer ticks after pause or reset', () => {
    const paused = { frames, currentIndex: 1, isPlaying: false, generationTimeMs: 1 };
    expect(playbackReducer(paused, { type: 'advance' })).toBe(paused);
    expect(playbackReducer(initialPlaybackState, { type: 'advance' })).toBe(initialPlaybackState);
  });

  it('ignores a tick from the run before a reset and restart', () => {
    const started = playbackReducer(initialPlaybackState, { type: 'start', frames });
    const reset = playbackReducer(started, { type: 'reset' });
    const restarted = playbackReducer(reset, { type: 'start', frames });
    const tick = { type: 'advance', expectedState: started };
    expect(playbackReducer(restarted, tick)).toBe(restarted);
  });

  it('preserves the position when paused immediately after starting', () => {
    const started = playbackReducer(initialPlaybackState, { type: 'start', frames });
    const paused = playbackReducer(started, { type: 'pause' });
    const resumed = playbackReducer(paused, { type: 'start' });
    expect(resumed.currentIndex).toBe(0);
    expect(resumed.isPlaying).toBe(true);
  });
  it('starts a prepared animation from the first frame', () => {
    const state = playbackReducer(initialPlaybackState, {
      type: 'start',
      frames,
      generationTimeMs: 1.25
    });

    expect(state).toEqual({ frames, currentIndex: 0, isPlaying: true, generationTimeMs: 1.25 });
  });

  it('advances and stops on the final frame', () => {
    const started = { frames, currentIndex: 1, isPlaying: true, generationTimeMs: 1 };
    const finished = playbackReducer(started, { type: 'advance', expectedState: started });

    expect(finished.currentIndex).toBe(2);
    expect(finished.isPlaying).toBe(false);
  });

  it('resumes from a paused frame and restarts after completion', () => {
    const paused = { frames, currentIndex: 1, isPlaying: false, generationTimeMs: 1 };
    const resumed = playbackReducer(paused, { type: 'start' });
    const restarted = playbackReducer({ ...paused, currentIndex: 2 }, { type: 'start' });

    expect(resumed.currentIndex).toBe(1);
    expect(resumed.isPlaying).toBe(true);
    expect(restarted.currentIndex).toBe(0);
  });

  it('replaces an old position and duration when a new run has no events', () => {
    const previous = { ...initialPlaybackState, frames, currentIndex: 2 };
    const next = playbackReducer(previous, {
      type: 'start',
      frames: [frames[0]],
      generationTimeMs: 1
    });
    expect(next).toEqual({
      frames: [frames[0]],
      currentIndex: 0,
      isPlaying: false,
      generationTimeMs: 1
    });
  });

  it('resets all playback state', () => {
    const reset = playbackReducer(
      { frames, currentIndex: 2, isPlaying: false, generationTimeMs: 1 },
      { type: 'reset' }
    );

    expect(reset).toEqual(initialPlaybackState);
  });
});

it('steps a paused run forward without starting a timer or stepping past the end', () => {
  const paused = { ...initialPlaybackState, frames };
  const next = playbackReducer(paused, { type: 'step' });
  const last = playbackReducer(next, { type: 'step' });

  expect(next).toMatchObject({ currentIndex: 1, isPlaying: false });
  expect(last).toMatchObject({ currentIndex: 2, isPlaying: false });
  expect(playbackReducer(last, { type: 'step' })).toBe(last);
  expect(playbackReducer(initialPlaybackState, { type: 'step' })).toBe(initialPlaybackState);
});

it('steps back from completion and resumes at the newly selected position', () => {
  const completed = { ...initialPlaybackState, frames, currentIndex: 2 };
  const rewound = playbackReducer(completed, { type: 'step-back' });
  expect(rewound).toMatchObject({ currentIndex: 1, isPlaying: false });
  const playing = playbackReducer(rewound, { type: 'start' });
  expect(playing).toMatchObject({ currentIndex: 1, isPlaying: true });
  expect(playbackReducer(playing, { type: 'step-back' })).toBe(playing);
});
