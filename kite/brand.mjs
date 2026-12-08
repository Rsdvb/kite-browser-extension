// Kite: everything that makes this build Kite's extension instead of Kettu's, applied while
// scripts/build.mjs bundles, so Kettu's sources stay as they are and upstream merges stay clean.
// See KITE.md. Pure apart from the esbuild plugin's file reads.

import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const KITE_DIR = path.dirname(fileURLToPath(import.meta.url))

/** Kite desktop's Native Messaging host; Kettu's stays `sh.kettu.browser`. */
export const NATIVE_HOST_NAME = 'io.github.rsdvb.kite'
const KETTU_HOST_NAME = 'sh.kettu.browser'

/**
 * Public SPKI key of Kite's extension key pair, so every unpacked or .crx install has the same ID.
 * The private key never enters this repository (the owner's Kite证书 folder and the
 * `CRX_PRIVATE_KEY` secret).
 * Derived extension ID: mbbblhjfgcijakchiflmbiehekacgogl
 */
export const PUBLIC_KEY =
  'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqLxnrd3PG/yWjNVnIAFixIS1PuDjH2gXuEoDCZar9tnyBzRYmbIXQslS9fQPJtOuuiaphfQaweGxk4igbGiT5TwRL9nwLAvFqPlHOtmDkwczRpaHYrHobcnL4vbDzOtfywmrohd9soTPT86WjRs3KqePWv6DvdC+8VDN/jT/yks/72jf/MmpqZLU6w6AiE2F+U+OwzydNW/6EXj4h9S8n8iqKZAntCisQ8QExLx+mSOTkaDH3+sLVPyuy7rFKEKvQqaSw9ab5IcYUaGuAcD39hJe01cxwuYthN8OwwVt8+6S7D0AUyxjum6DDZRgcx2WVRnSbiKmpIRrXIzLX6IFQQIDAQAB'
export const EXTENSION_ID = 'mbbblhjfgcijakchiflmbiehekacgogl'

/** Kite's build of an upstream version; bump it for a Kite-only release, reset it on a merge. */
export const KITE_REVISION = 1

/**
 * The manifest's version (dotted integers only, so Kite's revision is a fourth part, which also
 * keeps it above upstream's) and the version people see, which is also the release tag's.
 */
export function version(upstream) {
  return { manifest: `${upstream}.${KITE_REVISION}`, name: `${upstream}-kite.${KITE_REVISION}` }
}

/** Archive names: `kite-browser-connector-<version>-<target>.zip`. */
export const ARCHIVE_PREFIX = 'kite-browser-connector'

const NAME = 'Kite'
const ZH_NAME = '纸鸢'
const CJK = /[　-〿㐀-鿿豈-﫿＀-￯]/
const HAN = /[㐀-鿿豈-﫿]/
// The display name only: identifiers such as `inKettuGroup`, `focusKettu` or `KETTU_*` stay.
const WORD = /( ?)\bKettu\b( ?)/g

/**
 * Exact swaps in Kettu's sources, by path from the repository's root. A build fails when one no
 * longer matches, so an upstream change cannot slip Kettu's behavior back in.
 */
const CODE = {
  'src/shared/protocol.ts': [[`'${KETTU_HOST_NAME}'`, `'${NATIVE_HOST_NAME}'`]],
  // Kite registers no URL scheme, and `kettu://open` would start an installed Kettu instead.
  'src/popup/popup.ts': [
    ["void chrome.tabs.create({ url: 'kettu://open' }).catch(() => {})", 'void 0'],
    ['body.append(info, openBtn, diag)', 'body.append(info, diag)'],
  ],
  // Kite's home folder is `.huli` (shown only until the host reports its endpoint).
  'src/background/service-worker.ts': [["'~/.kettu/browser.sock'", "'~/.huli/browser.sock'"]],
}

/** A line of copy with Kettu's name swapped: 纸鸢 in Chinese, Kite elsewhere. */
export function brandLine(line) {
  const out = line.split(KETTU_HOST_NAME).join(NATIVE_HOST_NAME)
  if (!CJK.test(out)) return out.replace(WORD, `$1${NAME}$2`)
  const named = out.replace(WORD, (match, before, after, offset, whole) => {
    const left = before && !CJK.test(whole[offset - 1] ?? '') ? ' ' : ''
    const right = after && !CJK.test(whole[offset + match.length] ?? '') ? ' ' : ''
    return `${left}${ZH_NAME}${right}`
  })
  // Kite's Chinese copy says Agent where Kettu's says 智能体, set off from Han characters.
  return named.replace(/智能体/g, (match, offset, whole) => {
    const left = HAN.test(whole[offset - 1] ?? '') ? ' ' : ''
    const right = HAN.test(whole[offset + match.length] ?? '') ? ' ' : ''
    return `${left}Agent${right}`
  })
}

/** Text with every line branded. */
export function brandText(text) {
  return text.split('\n').map(brandLine).join('\n')
}

/** A source file's text as Kite builds it; `rel` is its path from the root, with `/`. */
export function brandSource(rel, text) {
  let next = text
  for (const [from, to] of CODE[rel] ?? []) {
    if (!next.includes(from)) throw new Error(`kite: ${rel} no longer holds ${from}`)
    next = next.split(from).join(to)
  }
  return brandText(next)
}

/** An esbuild plugin that brands every TypeScript source of the bundle. */
export function brandPlugin(root) {
  return {
    name: 'kite-brand',
    setup(build) {
      build.onLoad({ filter: /\.ts$/ }, (args) => {
        const rel = path.relative(root, args.path).replaceAll('\\', '/')
        if (rel.startsWith('..') || rel.includes('node_modules/')) return undefined
        return { contents: brandSource(rel, readFileSync(args.path, 'utf8')), loader: 'ts' }
      })
    },
  }
}

/** A `_locales/<lang>/messages.json` catalog with its messages branded. */
export function brandMessages(json) {
  const catalog = JSON.parse(json)
  for (const entry of Object.values(catalog)) {
    if (typeof entry.message === 'string') entry.message = brandLine(entry.message)
  }
  return `${JSON.stringify(catalog, null, 2)}\n`
}

/** Fails when a built file still names Kettu's host or misses Kite's. */
export function checkBundle(files) {
  const all = files.join('\n')
  if (all.includes(KETTU_HOST_NAME)) throw new Error(`kite: the bundle still names ${KETTU_HOST_NAME}`)
  if (!all.includes(NATIVE_HOST_NAME)) throw new Error(`kite: the bundle lacks ${NATIVE_HOST_NAME}`)
  if (all.includes('kettu://')) throw new Error('kite: the bundle still opens kettu:// links')
}
