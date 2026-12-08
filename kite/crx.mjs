// Kite: packs a built extension's zip into a signed CRX3 file, standard library only.
// usage: node kite/crx.mjs <extension.zip> <private-key.pem> <out.crx>
// The key is read from the file given (the release run writes the CRX_PRIVATE_KEY secret to a
// temporary file); nothing about it is printed. The format is Chromium's
// components/crx_file/crx3.proto: "Cr24", version 3, the header's length, the header, the zip.

import { createHash, createPrivateKey, createPublicKey, sign } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import process from 'node:process'
import { EXTENSION_ID } from './brand.mjs'

function varint(n) {
  const out = []
  while (n > 0x7f) {
    out.push((n & 0x7f) | 0x80)
    n >>>= 7
  }
  out.push(n)
  return Buffer.from(out)
}

/** A length-delimited protobuf field. */
const field = (number, bytes) => Buffer.concat([varint((number << 3) | 2), varint(bytes.length), bytes])

const u32 = (n) => {
  const b = Buffer.alloc(4)
  b.writeUInt32LE(n)
  return b
}

export function packCrx(zip, pem) {
  const key = createPrivateKey(pem)
  const spki = createPublicKey(key).export({ type: 'spki', format: 'der' })
  const crxId = createHash('sha256').update(spki).digest().subarray(0, 16)
  const id = crxId.toString('hex').replace(/[0-9a-f]/g, (c) => String.fromCharCode(97 + parseInt(c, 16)))
  if (id !== EXTENSION_ID) throw new Error('crx: this key is not the one behind Kite\'s extension ID')

  const signedData = field(1, crxId)
  const message = Buffer.concat([Buffer.from('CRX3 SignedData\x00', 'binary'), u32(signedData.length), signedData, zip])
  const signature = sign('sha256', message, key)
  const header = Buffer.concat([
    field(2, Buffer.concat([field(1, spki), field(2, signature)])),
    field(10000, signedData),
  ])
  return Buffer.concat([Buffer.from('Cr24'), u32(3), u32(header.length), header, zip])
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replaceAll('\\', '/').split('/').pop())) {
  const [zipPath, keyPath, outPath] = process.argv.slice(2)
  if (!zipPath || !keyPath || !outPath) {
    console.error('usage: node kite/crx.mjs <extension.zip> <private-key.pem> <out.crx>')
    process.exit(2)
  }
  writeFileSync(outPath, packCrx(readFileSync(zipPath), readFileSync(keyPath, 'utf8')))
  console.log(`Packed ${outPath} (extension ID ${EXTENSION_ID})`)
}
