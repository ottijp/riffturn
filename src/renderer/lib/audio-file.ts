import { desktopApi } from './desktop'

export async function readAudioFile(path: string): Promise<File> {
  const bytes = await desktopApi().readAudioFile(path)
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  const name = path.split(/[\\/]/).at(-1) || 'audio'
  return new File([copy.buffer], name, { type: audioMimeType(name) })
}

function audioMimeType(name: string): string {
  const extension = name.includes('.') ? name.split('.').at(-1)?.toLowerCase() : ''
  switch (extension) {
    case 'mp3':
      return 'audio/mpeg'
    case 'wav':
      return 'audio/wav'
    case 'm4a':
      return 'audio/mp4'
    case 'aac':
      return 'audio/aac'
    default:
      return ''
  }
}
