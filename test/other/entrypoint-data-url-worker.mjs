import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

import { supportsSyncHooks } from '../../supports-sync-hooks.mjs'

// A worker's entry module resolves with no parent, as the main entrypoint
// does, but it can be a data: URL, which the CommonJS loader cannot read.
const hookUrl = new URL('../../hook.mjs', import.meta.url)
const registerUrl = new URL('../../register-hooks.mjs', import.meta.url)
const syncPreload = `import { register } from ${JSON.stringify(registerUrl.href)}; register({ include: [] })`
const loaders = [
  ['async', ['--experimental-loader', hookUrl.href]]
]
if (supportsSyncHooks()) {
  loaders.push(['sync', ['--import', `data:text/javascript,${encodeURIComponent(syncPreload)}`]])
}

const entrypoint = fileURLToPath(new URL('../fixtures/data-url-worker.mjs', import.meta.url))
for (const [loader, args] of loaders) {
  const result = spawnSync(process.execPath, [...args, entrypoint], {
    encoding: 'utf8',
    env: { ...process.env, NODE_OPTIONS: '--no-warnings' }
  })
  assert.equal(result.status, 0, `${loader}\n${result.stderr}`)
  assert.equal(result.stdout.trim(), 'data url worker ran', `${loader}\n${result.stderr}`)
}
