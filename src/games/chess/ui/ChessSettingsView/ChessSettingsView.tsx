import { AssistSettings } from '@/shared/screens/AssistSettings/AssistSettings'
import { GAME_ROUTE } from '@/shared/lib/route.constants'
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
} from '@/games/chess/engine/chessSaves.constants'
import type { ChessSettings } from '@/games/chess/engine/chessSaves.types'
import { useStoredState } from '@/shared/storage/storage.hooks'
import { SettingsScreen } from '@/shared/screens/SettingsScreen/SettingsScreen'
import { SettingRow } from '@/shared/screens/SettingRow/SettingRow'

export function ChessSettingsView() {
  const [settings, setSettings] = useStoredState<ChessSettings>({
    key: SETTINGS_KEY,
    fallback: DEFAULT_SETTINGS,
  })

  return (
    <SettingsScreen game={GAME_ROUTE.CHESS}>
      <SettingRow
        label="Show the timer"
        checked={settings.showTimer}
        onChange={(showTimer) =>
          setSettings((current) => ({ ...current, showTimer }))
        }
      />
      <SettingRow
        label="Show coordinates"
        detail="Files and ranks along the edge of the board."
        checked={settings.showCoordinates}
        onChange={(showCoordinates) =>
          setSettings((current) => ({ ...current, showCoordinates }))
        }
      />
      <AssistSettings
        assists={settings}
        onChange={(patch) =>
          setSettings((current) => ({ ...current, ...patch }))
        }
      />
    </SettingsScreen>
  )
}
