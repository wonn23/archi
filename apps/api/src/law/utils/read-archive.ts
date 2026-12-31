import {AnnexParseError} from '@/common/errors/law.error'
import {inflateRawSync} from 'node:zlib'

/** 압축 파일에 든 파일 하나 */
export interface ArchiveEntry {
  /** 폴더를 뺀 파일 이름 */
  name: string
  bytes: Buffer
}

const END_SIGNATURE = 0x06054b50
const ENTRY_SIGNATURE = 0x02014b50
const END_LENGTH = 22
const ENTRY_LENGTH = 46
const LOCAL_LENGTH = 30
const UTF8_FLAG = 0x800
const ENCRYPTED_FLAG = 0x1
const STORED = 0
const DEFLATED = 8
// 별표 파일은 커도 몇 MB다. 잘못된 압축 파일이 메모리를 다 쓰지 않게 막는다
const MAX_ENTRY_LENGTH = 50 * 1024 * 1024

const findEnd = (bytes: Buffer): number => {
  for (let index = bytes.length - END_LENGTH; index >= 0; index--) {
    if (bytes.readUInt32LE(index) === END_SIGNATURE) return index
  }
  return -1
}

const inflate = (data: Buffer, method: number): Buffer => {
  if (method === STORED) return Buffer.from(data)
  AnnexParseError.assert(method === DEFLATED, '풀 수 없는 압축 방식입니다')
  return inflateRawSync(data, {maxOutputLength: MAX_ENTRY_LENGTH})
}

/** ZIP에 든 파일들. 지자체가 올린 ZIP은 파일 이름이 UTF-8이 아니면 EUC-KR(CP949)이다. 폴더는 뺀다. */
export const readArchive = (bytes: Buffer): ArchiveEntry[] => {
  const end = findEnd(bytes)
  AnnexParseError.assert(end !== -1, 'ZIP 파일이 아니거나 깨졌습니다')
  const count = bytes.readUInt16LE(end + 10)
  let offset = bytes.readUInt32LE(end + 16)
  const entries: ArchiveEntry[] = []
  for (let index = 0; index < count; index++) {
    AnnexParseError.assert(
      bytes.readUInt32LE(offset) === ENTRY_SIGNATURE,
      'ZIP 파일의 목록이 깨졌습니다',
    )
    const flags = bytes.readUInt16LE(offset + 8)
    const method = bytes.readUInt16LE(offset + 10)
    const compressedLength = bytes.readUInt32LE(offset + 20)
    const nameLength = bytes.readUInt16LE(offset + 28)
    const extraLength = bytes.readUInt16LE(offset + 30)
    const commentLength = bytes.readUInt16LE(offset + 32)
    const localOffset = bytes.readUInt32LE(offset + 42)
    const nameStart = offset + ENTRY_LENGTH
    const nameBytes = bytes.subarray(nameStart, nameStart + nameLength)
    offset = nameStart + nameLength + extraLength + commentLength
    const isEncrypted = (flags & ENCRYPTED_FLAG) !== 0
    AnnexParseError.assert(!isEncrypted, '암호가 걸린 ZIP 파일입니다')
    const isUtf8 = (flags & UTF8_FLAG) !== 0
    const path = new TextDecoder(isUtf8 ? 'utf-8' : 'euc-kr').decode(nameBytes)
    if (path.endsWith('/')) continue
    const dataStart =
      localOffset +
      LOCAL_LENGTH +
      bytes.readUInt16LE(localOffset + 26) +
      bytes.readUInt16LE(localOffset + 28)
    const data = bytes.subarray(dataStart, dataStart + compressedLength)
    const name = path.normalize('NFC').split('/').at(-1)!
    entries.push({name, bytes: inflate(data, method)})
  }
  return entries
}
