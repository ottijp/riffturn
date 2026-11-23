import type { DesktopApi } from '../../shared/desktop-api'

declare global {
  interface Window {
    riffturn?: DesktopApi
  }
}

export function desktopApi(): DesktopApi {
  if (!window.riffturn) throw new Error('Launch RiffTurn as a desktop app.')
  return window.riffturn
}
