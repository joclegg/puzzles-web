import { AssistSettings } from '@/shared/screens/AssistSettings/AssistSettings'
import { GAME_ROUTE } from '@/shared/lib/route.constants'
import { useStoredState } from '@/shared/storage/storage.hooks'
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
} from '@/games/codeBreaker/engine/codeBreakerSaves.constants'
import type { CodeBreakerSettings } from '@/games/codeBreaker/engine/codeBreakerSaves.types'
import { SettingsScreen } from '@/shared/screens/SettingsScreen/SettingsScreen'
import { SettingRow } from '@/shared/screens/SettingRow/SettingRow'

export function CodeBreakerSettingsView() {
  const [settings, setSettings] = useStoredState<CodeBreakerSettings>({
    key: SETTINGS_KEY,
    fallback: DEFAULT_SETTINGS,
  })

  function set(patch: Partial<CodeBreakerSettings>) {
    setSettings((current) => ({ ...current, ...patch }))
  }

  return (
    <SettingsScreen game={GAME_ROUTE.CODE_BREAKER}>
      <SettingRow
        label="Number the colours"
        detail="Show a number on each peg, so colours are easy to tell apart."
        checked={settings.showColourNumbers}
        onChange={(showColourNumbers) => set({ showColourNumbers })}
      />
      <SettingRow
        label="Colour first"
        detail="Choose a colour, then tap the slot where it goes."
        checked={settings.colourFirst ?? false}
        onChange={(colourFirst) => set({ colourFirst })}
      />
      <SettingRow
        label="Show the timer"
        checked={settings.showTimer}
        onChange={(showTimer) => set({ showTimer })}
      />
      <AssistSettings assists={settings} onChange={set} />
    </SettingsScreen>
  )
}
