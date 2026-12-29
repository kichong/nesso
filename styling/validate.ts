import { readFile } from 'node:fs/promises'
import { preparePluginPackage } from '@nesso-how/plugin/package'
import { parsePluginManifest } from '@nesso-how/plugin/runtime'

const manifest = JSON.parse(await readFile('package.json', 'utf8'))
const nesso = parsePluginManifest(manifest.nesso)
const entry = new Uint8Array(await readFile(nesso.entry))
const files = [{ path: nesso.entry, bytes: entry }]

const prepared = await preparePluginPackage({ manifest, files })
console.log(prepared.name, prepared.version, prepared.contentId)
