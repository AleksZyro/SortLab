import { expect, it } from 'vitest';
import { createRandomArray, presetOptions, ARRAY_MIN, ARRAY_MAX } from './datasets';
import { formatArrayInput, parseArrayInput } from '../utils/arrayInput';

it.each([ARRAY_MIN, ARRAY_MAX])(
  'generates %i values that round-trip through custom input',
  (size) => {
    const datasets = [createRandomArray(size), ...presetOptions.map(({ create }) => create(size))];
    for (const values of datasets) {
      expect(values).toHaveLength(size);
      expect(parseArrayInput(formatArrayInput(values))).toEqual({ values, error: '' });
    }
  }
);
