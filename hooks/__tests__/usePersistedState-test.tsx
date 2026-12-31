import { beforeEach, expect, test } from '@jest/globals';
import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import renderer, { act } from 'react-test-renderer';
import { usePersistedState } from '../usePersistedState';

const parse = (stored: unknown) => stored as number;
let state: ReturnType<typeof usePersistedState<number>>;

function Counter() {
  state = usePersistedState('count', 0, parse);
  return null;
}

beforeEach(() => AsyncStorage.clear());

test('loads what was stored and saves changes', async () => {
  await AsyncStorage.setItem('count', '5');
  await act(async () => void renderer.create(<Counter />));
  expect(state[0]).toBe(5);

  await act(async () => state[1]((n) => n + 1));
  expect(await AsyncStorage.getItem('count')).toBe('6');
});

test('keeps changes made before loading finishes', async () => {
  await AsyncStorage.setItem('count', '5');
  act(() => void renderer.create(<Counter />));
  expect(state[0]).toBe(0);
  await act(async () => state[1]((n) => n + 1));
  expect(state[0]).toBe(6);
});

test('starts again if what was stored is unreadable', async () => {
  await AsyncStorage.setItem('count', '{oops');
  await act(async () => void renderer.create(<Counter />));
  expect(state[0]).toBe(0);
});
