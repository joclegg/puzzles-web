import { useGameText } from '@/shared/game/alternativeNames.hooks'
import type { ReactNode } from 'react'

import { LAUNCHER_ROUTE, SCREEN } from '@/shared/lib/route.constants'
import { routeHash } from '@/shared/lib/route.functions'
import { cn } from '@/shared/lib/utils.functions'
import { MENU_ACCENT_CLASS } from '@/shared/screens/MenuScreen/MenuScreen.constants'
import { ScreenHeader } from '@/shared/ui/ScreenHeader/ScreenHeader'
import { SETTINGS_TABS } from '@/shared/screens/SettingsScreen/SettingsScreen.constants'

export function SettingsScreen({
  game,
  children,
}: {
  game: string
  children: ReactNode
}) {
  const gameText = useGameText()
  const current =
    SETTINGS_TABS.find((tab) => tab.route === game) ?? SETTINGS_TABS[0]
  const general = current.route === LAUNCHER_ROUTE.SETTINGS
  return (
    <main
      className={cn(
        'mx-auto flex max-w-3xl flex-col px-4 pb-8',
        MENU_ACCENT_CLASS[current.accent],
      )}
    >
      <ScreenHeader title="Settings" back={general ? [] : [game]} />
      <nav
        aria-label="Games"
        className="sticky top-0 z-10 -mx-4 flex [scrollbar-width:none] gap-1 overflow-x-auto bg-background/90 px-4 py-2 backdrop-blur"
      >
        {SETTINGS_TABS.map((tab) => (
          <a
            key={tab.route}
            href={routeHash(
              tab.route === LAUNCHER_ROUTE.SETTINGS
                ? [tab.route]
                : [tab.route, SCREEN.SETTINGS],
            )}
            aria-current={tab.route === current.route ? 'page' : undefined}
            className={cn(
              'shrink-0 rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap ring-1 transition-colors',
              MENU_ACCENT_CLASS[tab.accent],
              tab.route === current.route
                ? 'bg-game text-background ring-game'
                : 'text-muted-foreground ring-border hover:text-game hover:ring-game/50',
            )}
          >
            {gameText(tab.label)}
          </a>
        ))}
      </nav>
      {!general && (
        <p className="mt-2 text-sm text-muted-foreground">
          Helpers such as hints, mistake checks and highlights start on for new
          players. Turn off any you don't want below.
        </p>
      )}
      <div className="mt-2 rounded-2xl bg-linear-to-b from-game/10 to-transparent px-4 pb-2 ring-1 ring-game/20">
        {children}
      </div>
    </main>
  )
}
