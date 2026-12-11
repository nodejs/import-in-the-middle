import assert from 'node:assert/strict'
import { syncBuiltinESMExports } from 'node:module'

import { createWrapperModuleSync } from '../../wrapper.mjs'

const { default: events } = await import('node:events')
const options = { url: 'node:events', specifier: 'events' }
const result = createWrapperModuleSync(options)
const once = Object.getOwnPropertyDescriptor(events, 'once')

try {
  Object.defineProperty(events, 'once', { enumerable: false })
  Object.defineProperty(events, 'iitmAddedExport', { configurable: true, enumerable: true })
  syncBuiltinESMExports()
  assert.deepEqual(createWrapperModuleSync(options), result)
} finally {
  Reflect.deleteProperty(events, 'iitmAddedExport')
  Object.defineProperty(events, 'once', once)
  syncBuiltinESMExports()
}
