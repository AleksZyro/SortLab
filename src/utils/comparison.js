import { createVisualizationFrames } from './visualization';
const progressAt = (index, frameCount) =>
  index >= frameCount - 1 ? 100 : Math.round((index / (frameCount - 1)) * 100);

export function createComparisonTimeline(leftRun, rightRun) {
  const left = createVisualizationFrames(leftRun);
  const right = createVisualizationFrames(rightRun);
  const length = Math.max(left.length, right.length);
  return Array.from({ length }, (_, index) => ({
    left: left[Math.min(index, left.length - 1)],
    right: right[Math.min(index, right.length - 1)],
    leftProgress: progressAt(index, left.length),
    rightProgress: progressAt(index, right.length),
    leftComplete: index >= left.length - 1,
    rightComplete: index >= right.length - 1
  }));
}
