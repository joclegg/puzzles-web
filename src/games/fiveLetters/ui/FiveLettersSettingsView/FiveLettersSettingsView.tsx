import { AssistSettings } from '@/shared/screens/AssistSettings/AssistSettings'
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
} from '@/games/fiveLetters/engine/fiveLettersSaves.constants'
import type { FiveLettersSettings } from '@/games/fiveLetters/engine/fiveLettersSaves.types'
import { GAME_ROUTE } from '@/shared/lib/route.constants'
import { useStoredState } from '@/shared/storage/storage.hooks'
import { SettingsScreen } from '@/shared/screens/SettingsScreen/SettingsScreen'
import { SettingRow } from '@/shared/screens/SettingRow/SettingRow'
import { OptionGroup } from '@/shared/ui/OptionGroup/OptionGroup'

export function FiveLettersSettingsView() {
  const [settings, setSettings] = useStoredState<FiveLettersSettings>({
    key: SETTINGS_KEY,
    fallback: DEFAULT_SETTINGS,
  })

  return (
    <SettingsScreen game={GAME_ROUTE.FIVE_LETTERS}>
      <SettingRow
        label="Hard mode"
        detail="Every green and yellow letter you find must be used in later guesses. Applies to new games."
        checked={settings.hardMode}
        onChange={(hardMode) =>
          setSettings((current) => ({ ...current, hardMode }))
        }
      />
      <SettingRow
        label="High contrast colours"
        detail="Orange and blue instead of green and yellow."
        checked={settings.highContrast}
        onChange={(highContrast) =>
          setSettings((current) => ({ ...current, highContrast }))
        }
      />
      <h2 className="pt-2 font-semibold text-game">Entering letters</h2>
      <OptionGroup
        label="Entering letters"
        options={['fromLeft', 'letterFirst']}
        value={settings.letterFirst ? 'letterFirst' : 'fromLeft'}
        labels={{ fromLeft: 'Fill from left', letterFirst: 'Letter first' }}
        onChange={(mode) =>
          setSettings((current) => ({
            ...current,
            letterFirst: mode === 'letterFirst',
          }))
        }
      />
      <p className="text-sm text-muted-foreground">
        {settings.letterFirst
          ? 'Choose a letter, then tap each empty square where it goes.'
          : 'Type to fill the next empty square, or tap an empty square first.'}
      </p>
      <AssistSettings
        assists={settings}
        onChange={(patch) =>
          setSettings((current) => ({ ...current, ...patch }))
        }
      />
    </SettingsScreen>
  )
}
