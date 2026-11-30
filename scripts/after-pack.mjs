import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'

function findRceditX64() {
  const cacheRoot = path.join(
    process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'),
    'electron-builder',
    'Cache',
    'winCodeSign'
  )
  if (!fs.existsSync(cacheRoot)) return null
  for (const entry of fs.readdirSync(cacheRoot)) {
    const candidate = path.join(cacheRoot, entry, 'rcedit-x64.exe')
    if (fs.existsSync(candidate)) return candidate
  }
  return null
}

export default async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return
  const exePath = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.exe`)
  const icoPath = path.resolve('resources/icon.ico')
  if (!fs.existsSync(exePath) || !fs.existsSync(icoPath)) return

  const rcedit = findRceditX64()
  if (!rcedit) {
    console.warn('[afterPack] rcedit-x64.exe not found in electron-builder cache; skipping icon patch.')
    return
  }

  execFileSync(rcedit, [exePath, '--set-icon', icoPath], { stdio: 'inherit' })
  console.log(`[afterPack] Embedded transparent icon into ${exePath}`)
}
