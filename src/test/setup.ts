import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// jsdom polyfills used by Radix ScrollArea / ResizeObserver / scrollIntoView
if (typeof Element !== 'undefined') {
  Element.prototype.scrollIntoView = () => undefined
}

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {
      // no-op in jsdom
    }
    unobserve() {
      // no-op in jsdom
    }
    disconnect() {
      // no-op in jsdom
    }
  }
}

afterEach(() => {
  cleanup()
})
