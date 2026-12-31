import { expect, test } from '@jest/globals';
import { toggleAccessoryIn } from '../accessories';

test('puts accessories on and takes them off', () => {
  expect(toggleAccessoryIn([], 'wings')).toEqual(['wings']);
  expect(toggleAccessoryIn(['wings', 'surf'], 'wings')).toEqual(['surf']);
});

test('swaps an accessory for another in the same slot', () => {
  expect(toggleAccessoryIn(['wings', 'surf'], 'wings-green')).toEqual(['surf', 'wings-green']);
  expect(toggleAccessoryIn(['suitcases'], 'luggage')).toEqual(['luggage']);
});
