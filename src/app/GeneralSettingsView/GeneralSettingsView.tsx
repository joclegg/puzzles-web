import {
  setAlternativeNames,
  useAlternativeNames,
} from '@/shared/game/alternativeNames.hooks'
import { routeHash } from '@/shared/lib/route.functions'
import { LAUNCHER_ROUTE } from '@/shared/lib/route.constants'
import type { Account } from '@/shared/sync/sync.types'
import { DeleteAccount } from '@/shared/sync/DeleteAccount/DeleteAccount'
import { SettingsScreen } from '@/shared/screens/SettingsScreen/SettingsScreen'
import { ThemePicker } from '@/shared/ui/ThemePicker/ThemePicker'

export function GeneralSettingsView({ account }: { account: Account }) {
  const alternativeNames = useAlternativeNames()
  return (
    <SettingsScreen game={LAUNCHER_ROUTE.SETTINGS}>
      <ThemePicker />
      <label className="flex items-center gap-2 py-2">
        <input
          type="checkbox"
          role="switch"
          checked={alternativeNames}
          onChange={(event) => setAlternativeNames(event.currentTarget.checked)}
        />
        Alternative names
      </label>
      <p className="text-sm text-muted-foreground">Applies to every game.</p>
      {account.email !== null && (
        <DeleteAccount onDeleteAccount={account.onDeleteAccount} />
      )}
      <nav aria-label="Legal" className="mt-6 flex flex-wrap gap-4 text-sm">
        <a
          className="underline"
          data-testid="privacy_policy"
          href={routeHash([LAUNCHER_ROUTE.PRIVACY])}
        >
          Privacy policy
        </a>
        <a
          className="underline"
          href={routeHash([LAUNCHER_ROUTE.DELETE_ACCOUNT])}
        >
          Delete your account
        </a>
      </nav>
    </SettingsScreen>
  )
}
