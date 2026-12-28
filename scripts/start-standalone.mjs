// Runs the production build the way the container does: `next start` ignores standalone output.
import { cp } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..')
const standalone = path.join(root, '.next/standalone')

await cp(path.join(root, '.next/static'), path.join(standalone, '.next/static'), {
  recursive: true,
})

process.env.PORT ??= '3000'
process.env.HOSTNAME ??= '127.0.0.1'
await import(pathToFileURL(path.join(standalone, 'server.js')).href)
