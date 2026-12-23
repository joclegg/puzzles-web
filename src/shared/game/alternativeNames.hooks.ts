import { useSyncExternalStore } from 'react'

import {
  alternativeNames,
  hasHexName,
  hexGameName,
  oopsquaresText,
  renameGameText,
} from '@/shared/game/alternativeNames.functions'
import { createRandom, newSeed } from '@/shared/lib/random.functions'
import { readStored, writeStored } from '@/shared/storage/storage.functions'

const KEY = 'launcher.alternativeNames'
const CHANGE_EVENT = 'puzzles:alternativeNames'
const SESSION_NAMES = alternativeNames(createRandom(newSeed()))

export function setAlternativeNames(value: boolean) {
  writeStored({ key: KEY, value })
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function useAlternativeNames() {
  return useSyncExternalStore(subscribe, getSnapshot)
}

export function useGameText() {
  const enabled = useAlternativeNames()
  return (text: string) =>
    enabled ? renameGameText({ text, names: SESSION_NAMES }) : text
}

export function useHasHexName(name: string) {
  const enabled = useAlternativeNames()
  return enabled && hasHexName({ name, names: SESSION_NAMES })
}

export function useHexGameName() {
  const enabled = useAlternativeNames()
  return (name: string) =>
    enabled ? hexGameName({ name, names: SESSION_NAMES }) : null
}

export function useMinesText() {
  const enabled = useAlternativeNames()
  return (text: string) => (enabled ? oopsquaresText(text) : text)
}

function getSnapshot() {
  return readStored({ key: KEY, fallback: false })
}

function subscribe(listener: () => void) {
  window.addEventListener(CHANGE_EVENT, listener)
  window.addEventListener('storage', listener)
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener)
    window.removeEventListener('storage', listener)
  }
}
