// The synchronous resolve hook also fires for require(). A module's star
// re-exports must still be resolved with the ESM resolver when the most
// recent resolve before its load was a CommonJS require() elsewhere.

import { createRequire } from 'node:module'
import { register, supportsSyncHooks } from '../../register-hooks.mjs'
import Hook from '../../index.js'
import { strictEqual } from 'node:assert'

if (!supportsSyncHooks()) {
  console.log(`Skipping ${process.env.IITM_TEST_FILE || import.meta.url}: synchronous hooks unsupported on this Node.js`)
  process.exit(0)
}

const warnings = []
process.on('warning', (warning) => warnings.push(warning))

register()

let topExports
// eslint-disable-next-line no-new
new Hook((exports, name) => {
  if (typeof name === 'string' && name.endsWith('/reexport-nested-top.mjs')) {
    topExports = exports
  }
})

// import() resolves synchronously but loads later, so this require() runs in
// between and is the last resolve the hook sees before the module is wrapped.
const require = createRequire(import.meta.url)
const pending = import('../fixtures/reexport-nested-top.mjs')
strictEqual(require('../fixtures/cjs-transitive-c.js').value, 'deep')
const top = await pending

// Warnings are emitted on the next tick.
await new Promise((resolve) => setImmediate(resolve))
strictEqual(warnings.find((warning) => /failed to wrap/.test(warning.message))?.cause?.message, undefined)
strictEqual(top.nested, 42)
strictEqual(top.unique, 43)
strictEqual(topExports?.nested, 42)
strictEqual(topExports?.unique, 43)
