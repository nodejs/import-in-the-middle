import { Worker } from 'node:worker_threads'

const source = "import { parentPort } from 'node:worker_threads'; parentPort.postMessage('data url worker ran')"
const worker = new Worker(new URL(`data:text/javascript,${encodeURIComponent(source)}`))
worker.once('message', (message) => {
  console.log(message)
  worker.terminate()
})
