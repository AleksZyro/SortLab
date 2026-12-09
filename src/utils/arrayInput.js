import { ARRAY_MAX, VALUE_MAX, VALUE_MIN } from '../config/datasets';

export const formatArrayInput = (array) => array.join(', ');

export const parseArrayInput = (input) => {
  const parts = input.split(/[,\s;]+/).filter(Boolean);

  if (!parts.length) {
    return {
      values: [],
      error: 'Gib mindestens eine Zahl ein.'
    };
  }

  if (parts.length > ARRAY_MAX) {
    return {
      values: [],
      error: `${parts.length} Werte eingegeben. Maximal ${ARRAY_MAX} sind erlaubt.`
    };
  }

  const invalidPart = parts.find((part) => !/^[+-]?\d+$/.test(part));

  if (invalidPart) {
    return {
      values: [],
      error: `"${invalidPart}" ist keine ganze Zahl.`
    };
  }

  const values = parts.map((part) => Number(part));
  const outOfRange = values.find((value) => value < VALUE_MIN || value > VALUE_MAX);

  if (outOfRange !== undefined) {
    return {
      values: [],
      error: `${outOfRange} liegt ausserhalb des Bereichs. Werte müssen zwischen ${VALUE_MIN} und ${VALUE_MAX} liegen.`
    };
  }

  return {
    values,
    error: ''
  };
};
