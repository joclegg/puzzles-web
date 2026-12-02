import { AssistSettings } from '@/shared/screens/AssistSettings/AssistSettings'
import { GAME_ROUTE } from '@/shared/lib/route.constants'
import { useStoredState } from '@/shared/storage/storage.hooks'
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
} from '@/games/codeBreaker/engine/codeBreakerSaves.constants'
import type { CodeBreakerSettings } from '@/games/codeBreaker/engine/codeBreakerSaves.types'
import { SettingsScreen } from '@/shared/screens/SettingsScreen/SettingsScreen'
import { OptionGroup } from '@/shared/ui/OptionGroup/OptionGroup'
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
      <h2 className="pt-2 font-semibold text-game">Entering colours</h2>
      <OptionGroup
        label="Entering colours"
        options={['fromLeft', 'colourFirst']}
        value={settings.colourFirst ? 'colourFirst' : 'fromLeft'}
        labels={{ fromLeft: 'Fill from left', colourFirst: 'Colour first' }}
        onChange={(mode) => set({ colourFirst: mode === 'colourFirst' })}
      />
      <p className="text-sm text-muted-foreground">
        {settings.colourFirst
          ? 'Choose a colour, then tap each empty slot where it goes.'
          : 'Choose a colour to fill the next empty slot, or tap an empty slot first.'}
      </p>
      <SettingRow
        label="Show the timer"
        checked={settings.showTimer}
        onChange={(showTimer) => set({ showTimer })}
      />
      <AssistSettings assists={settings} onChange={set} />
    </SettingsScreen>
  )
}
