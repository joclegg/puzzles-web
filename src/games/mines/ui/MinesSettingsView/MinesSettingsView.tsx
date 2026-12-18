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
import { OptionGroup } from '@/shared/ui/OptionGroup/OptionGroup'
import {
  TAP_CELL,
  TAP_CELL_LABEL,
  TAP_NUMBER,
  TAP_NUMBER_LABEL,
} from '@/games/mines/ui/MinesSettingsView/MinesSettingsView.constants'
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
      <h2 className="pt-2 font-semibold text-game">Tapping</h2>
      <p className="text-sm font-medium">Tap a cell</p>
      <OptionGroup
        label="Tap a cell"
        options={Object.values(TAP_CELL)}
        value={settings.tapToFlag ? TAP_CELL.FLAG : TAP_CELL.OPEN}
        labels={TAP_CELL_LABEL}
        onChange={(tap) => set({ tapToFlag: tap === TAP_CELL.FLAG })}
      />
      <p className="text-sm text-muted-foreground">
        {settings.tapToFlag
          ? 'Tap a cell to flag it, and long press or right click to open it.'
          : 'Tap a cell to open it.'}
      </p>
      <p className="pt-2 text-sm font-medium">Tap a number</p>
      <OptionGroup
        label="Tap a number"
        options={Object.values(TAP_NUMBER)}
        value={
          !settings.flagFromNumber
            ? TAP_NUMBER.OFF
            : settings.flagHighlight
              ? TAP_NUMBER.HIGHLIGHT
              : TAP_NUMBER.FLAG
        }
        labels={TAP_NUMBER_LABEL}
        onChange={(tap) =>
          set({
            flagFromNumber: tap !== TAP_NUMBER.OFF,
            flagHighlight: tap !== TAP_NUMBER.FLAG,
          })
        }
      />
      <p className="text-sm text-muted-foreground">
        {minesText(
          !settings.flagFromNumber
            ? 'Tapping a number does not place flags.'
            : settings.flagHighlight
              ? 'Tap a number whose mines are not all flagged, and the cells next to it light up. Tap one to place a flag.'
              : 'Tap a number whose mines are not all flagged, then a cell next to it, to place a flag.',
        )}
      </p>
      <h2 className="pt-2 font-semibold text-game">More</h2>
      <SettingRow
        label="Notes"
        detail={minesText(
          'Show the notes colours under the board. Mark a number in a colour, then draw a cage in that colour around the cells it could mean. Cages can overlap.',
        )}
        testId="setting_notes"
        checked={settings.notes}
        onChange={(notes) => set({ notes })}
      />
      <SettingRow
        label="Flag button"
        detail="Show the flag mode button at the top and under the board."
        testId="setting_show_flag_button"
        checked={settings.showFlagButton}
        onChange={(showFlagButton) => set({ showFlagButton })}
      />
      <SettingRow
        label="Hold to flag"
        detail="Long press or right click a cell to place a flag."
        testId="setting_hold_to_flag"
        checked={settings.holdToFlag}
        onChange={(holdToFlag) => set({ holdToFlag })}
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
        label="Show the timer"
        checked={settings.showTimer}
        onChange={(showTimer) => set({ showTimer })}
      />
      <AssistSettings assists={settings} onChange={set} />
    </SettingsScreen>
  )
}
