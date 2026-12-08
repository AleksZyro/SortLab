import { describe, expect, it } from 'vitest';
import { formatArrayInput, parseArrayInput } from './arrayInput';

describe('parseArrayInput', () => {
  it('parses comma separated integers', () => {
    expect(parseArrayInput('5, 2, -1, 8')).toEqual({
      values: [5, 2, -1, 8],
      error: ''
    });
  });

  it('parses whitespace and semicolon separated integers', () => {
    expect(parseArrayInput('5 2; -1, 8')).toEqual({
      values: [5, 2, -1, 8],
      error: ''
    });
  });

  it('accepts rows and tabs pasted from a spreadsheet', () => {
    expect(parseArrayInput('5\t2\r\n-1\t8').values).toEqual([5, 2, -1, 8]);
  });

  it('rejects empty input', () => {
    expect(parseArrayInput('  ')).toEqual({
      values: [],
      error: 'Gib mindestens eine Zahl ein.'
    });
  });

  it('rejects pasted separators without any values', () => {
    expect(parseArrayInput(', ;\t,\n').error).toBe('Gib mindestens eine Zahl ein.');
  });

  it('reports the actual number of values above the limit', () => {
    expect(parseArrayInput(Array(65).fill('1').join(',')).error).toBe(
      '65 Werte eingegeben. Maximal 64 sind erlaubt.'
    );
  });

  it('rejects decimal values', () => {
    expect(parseArrayInput('1, 2.5, 3')).toEqual({
      values: [],
      error: '"2.5" ist keine ganze Zahl.'
    });
  });

  it('rejects values outside the supported range', () => {
    expect(parseArrayInput('1, 120, 3')).toEqual({
      values: [],
      error: '120 liegt ausserhalb des Bereichs. Werte müssen zwischen -99 und 99 liegen.'
    });
  });
});

describe('formatArrayInput', () => {
  it('formats arrays for the input field', () => {
    expect(formatArrayInput([5, 2, -1, 8])).toBe('5, 2, -1, 8');
  });
});
