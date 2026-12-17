import { AssistSettings } from '@/shared/screens/AssistSettings/AssistSettings'
import { GAME_ROUTE } from '@/shared/lib/route.constants'
import { useStoredState } from '@/shared/storage/storage.hooks'
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
} from '@/games/mines/engine/minesSaves.constants'
import type { MinesSettings } from '@/games/mines/engine/minesSaves.types'
import { useMinesText } from '@/shared/game/alternativeNames.hooks'
import { SettingsScreen } from '@/shared/screens/SettingsScreen/SettingsScreen'
import { SettingRow } from '@/shared/screens/SettingRow/SettingRow'

export function MinesSettingsView() {
  const minesText = useMinesText()
  const [settings, setSettings] = useStoredState<MinesSettings>({
    key: SETTINGS_KEY,
    fallback: DEFAULT_SETTINGS,
  })

  function set(patch: Partial<MinesSettings>) {
    setSettings((current) => ({ ...current, ...patch }))
  }

  return (
    <SettingsScreen game={GAME_ROUTE.MINES}>
      <SettingRow
        label="Flag button"
        detail="Show the flag mode button at the top and under the board."
        testId="setting_show_flag_button"
        checked={settings.showFlagButton}
        onChange={(showFlagButton) => set({ showFlagButton })}
      />
      <SettingRow
        label="Tap to flag"
        detail="Tap a cell to flag it, and long press or right click to open it."
        testId="setting_tap_to_flag"
        checked={settings.tapToFlag}
        onChange={(tapToFlag) => set({ tapToFlag })}
      />
      <SettingRow
        label="Hold to flag"
        detail="Long press or right click a cell to place a flag."
        testId="setting_hold_to_flag"
        checked={settings.holdToFlag}
        onChange={(holdToFlag) => set({ holdToFlag })}
      />
      <SettingRow
        label="Tap a number to flag"
        detail={minesText(
          'Tap a number whose mines are not all flagged, then a cell next to it, to place a flag.',
        )}
        testId="setting_flag_from_number"
        checked={settings.flagFromNumber}
        onChange={(flagFromNumber) => set({ flagFromNumber })}
      />
      <SettingRow
        label="Open around a number"
        detail={minesText(
          'Tap a number whose mines are all flagged to open the cells around it.',
        )}
        checked={settings.chordOpen}
        onChange={(chordOpen) => set({ chordOpen })}
      />
      <SettingRow
        label="Notes"
        detail={minesText(
          'Show a notes button. Mark a number in a colour, then draw a cage in that colour around the cells it could mean. Cages can overlap.',
        )}
        testId="setting_notes"
        checked={settings.notes}
        onChange={(notes) => set({ notes })}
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
