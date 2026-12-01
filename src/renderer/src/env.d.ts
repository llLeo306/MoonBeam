/// <reference types="vite/client" />
import type { BanduApi } from '../../shared/types'

declare module '*?url' {
  const src: string
  export default src
}

interface LocalFontData {
  family: string
  fullName: string
  postscriptName: string
  style: string
}

declare global {
  interface Window {
    api: BanduApi
    queryLocalFonts?: () => Promise<LocalFontData[]>
  }
}

export {}
