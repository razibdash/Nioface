import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { brotliCompress, gzip } from 'node:zlib'
import type { Plugin } from 'vite'

const toGzip = promisify(gzip)
const toBrotli = promisify(brotliCompress)

// Writes .gz and .br copies of text files so the web server can send them as they are.
export default function compress(): Plugin {
  let outDir = ''

  return {
    name: 'nioface:compress',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    // closeBundle runs after files from public/ have been copied.
    async closeBundle() {
      const entries = await readdir(outDir, { recursive: true, withFileTypes: true })

      await Promise.all(
        entries
          .filter((entry) => entry.isFile() && /\.(js|css|html|svg|json)$/.test(entry.name))
          .map(async (entry) => {
            const file = join(entry.parentPath, entry.name)
            const source = await readFile(file)
            if (source.length < 1024) return

            await writeFile(`${file}.gz`, await toGzip(source, { level: 9 }))
            await writeFile(`${file}.br`, await toBrotli(source))
          }),
      )
    },
  }
}
