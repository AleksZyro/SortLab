import { useEffect, useMemo, useReducer } from 'react';

export const initialPlaybackState = {
  frames: [],
  currentIndex: 0,
  isPlaying: false,
  generationTimeMs: 0
};

export const playbackReducer = (state, action) => {
  switch (action.type) {
    case 'start': {
      const frames = action.frames ?? state.frames;
      if (frames.length <= 1) {
        return {
          ...initialPlaybackState,
          frames,
          generationTimeMs: action.generationTimeMs ?? state.generationTimeMs
        };
      }

      const isAtEnd = state.currentIndex >= frames.length - 1;
      return {
        ...state,
        frames,
        currentIndex: action.frames || isAtEnd ? 0 : state.currentIndex,
        generationTimeMs: action.generationTimeMs ?? state.generationTimeMs,
        isPlaying: true
      };
    }
    case 'pause':
      return { ...state, isPlaying: false };
    case 'advance': {
      if (!state.isPlaying || state.frames.length === 0 || action.expectedState !== state) {
        return state;
      }
      const lastIndex = state.frames.length - 1;
      const nextIndex = Math.min(state.currentIndex + 1, lastIndex);
      return {
        ...state,
        currentIndex: nextIndex,
        isPlaying: nextIndex < lastIndex
      };
    }
    case 'step':
      return state.isPlaying || state.currentIndex >= state.frames.length - 1
        ? state
        : { ...state, currentIndex: state.currentIndex + 1 };
    case 'step-back':
      return state.isPlaying || !state.currentIndex
        ? state
        : { ...state, currentIndex: state.currentIndex - 1 };
    case 'reset':
      return { ...initialPlaybackState };
    default:
      return state;
  }
};

export const usePlayback = (delay, active = true) => {
  const [state, dispatch] = useReducer(playbackReducer, initialPlaybackState);

  useEffect(() => {
    if (!active) {
      dispatch({ type: 'pause' });
      return undefined;
    }
    if (!state.isPlaying) {
      return undefined;
    }

    const timeoutId = window.setTimeout(
      () => dispatch({ type: 'advance', expectedState: state }),
      delay
    );
    return () => window.clearTimeout(timeoutId);
  }, [active, delay, state]);

  return useMemo(() => {
    const lastIndex = state.frames.length - 1;
    const hasStarted = state.frames.length > 0;
    const isComplete = hasStarted && state.currentIndex === lastIndex;
    const progress = isComplete
      ? 100
      : hasStarted
        ? Math.round((state.currentIndex / lastIndex) * 100)
        : 0;

    return {
      ...state,
      currentFrame: state.frames[state.currentIndex],
      isPaused: hasStarted && !state.isPlaying && !isComplete,
      isComplete,
      progress,
      start: (frames, generationTimeMs) => dispatch({ type: 'start', frames, generationTimeMs }),
      resume: () => dispatch({ type: 'start' }),
      step: () => dispatch({ type: 'step' }),
      stepBack: () => dispatch({ type: 'step-back' }),
      pause: () => dispatch({ type: 'pause' }),
      reset: () => dispatch({ type: 'reset' })
    };
  }, [state]);
};
