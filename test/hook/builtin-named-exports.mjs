import { ok, strictEqual } from 'node:assert/strict'

import Hook from '../../index.js'

let capturedExports
const hook = new Hook(['events'], (exports) => {
  capturedExports = exports
})

const events = await import('node:events')
const { prototype } = await import('../fixtures/star-builtin.mjs')

strictEqual(prototype, 42)
strictEqual(Object.hasOwn(events, 'prototype'), false)
ok(Object.hasOwn(events.default, 'prototype'))

ok(capturedExports)
strictEqual(Object.hasOwn(capturedExports, 'prototype'), false)
strictEqual(typeof capturedExports.once, 'function')
strictEqual(capturedExports.default, events.default)

hook.unhook()
