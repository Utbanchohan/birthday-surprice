import { useSyncExternalStore } from 'react'

let currentPortrait = null
const listeners = new Set()

export function setSessionPortrait(portrait) {
  currentPortrait = portrait
  listeners.forEach((listener) => listener())
}

export function clearSessionPortrait() {
  currentPortrait = null
  listeners.forEach((listener) => listener())
}

export function getSessionPortrait() {
  return currentPortrait
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useSessionPortrait() {
  return useSyncExternalStore(subscribe, getSessionPortrait, getSessionPortrait)
}
