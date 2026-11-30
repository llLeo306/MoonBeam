/// <reference types="vite/client" />
import type { BanduApi } from '../../shared/types'

declare module '*?url' {
  const src: string
  export default src
}

declare global {
  interface Window {
    api: BanduApi
  }
}

export {}
