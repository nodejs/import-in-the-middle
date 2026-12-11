import { ok, strictEqual } from 'node:assert/strict'

import { getExports, hasModuleExportsCJSDefault } from '../../lib/get-exports.mjs'
import { driveAsync } from '../../lib/io.mjs'

for (const [url, format, source] of [
  ['node:events', 'builtin', null],
  ['file:///events.cjs', 'commonjs', "module.exports = require('node:events')"]
]) {
  const io = { load: async () => ({ source, format }) }
  const names = await driveAsync(getExports(url, { format }), io)

  ok(names instanceof Set)
  strictEqual(names.has('prototype'), false)
  ok(names.has('once'))
  ok(names.has('default'))
  strictEqual(names.has('module.exports'), hasModuleExportsCJSDefault)
}
