import { HexKakuro } from '@/app/HexKakuro/HexKakuro'
import { HEX_GAMES } from '@/app/HexLabView/HexLabView.constants'
import { HexMines } from '@/app/HexMines/HexMines'
import { HexSightlines } from '@/app/HexSightlines/HexSightlines'
import { HexSudoku } from '@/app/HexSudoku/HexSudoku'
import { HexTwoTone } from '@/app/HexTwoTone/HexTwoTone'
import { LAUNCHER_ROUTE } from '@/shared/lib/route.constants'
import { routeHash } from '@/shared/lib/route.functions'
import { cn } from '@/shared/lib/utils.functions'
import { MenuScreen } from '@/shared/screens/MenuScreen/MenuScreen'
import { MENU_ACCENT } from '@/shared/screens/MenuScreen/MenuScreen.constants'
import { ScreenHeader } from '@/shared/ui/ScreenHeader/ScreenHeader'

export function HexLabView({
  screen,
  standalone = false,
}: {
  screen: string
  standalone?: boolean
}) {
  const current = HEX_GAMES.find((game) => game.id === screen) ?? HEX_GAMES[0]
  return (
    <MenuScreen accent={MENU_ACCENT.SIGHTLINES}>
      {standalone ? (
        <h1 className="pt-4 text-center text-xl font-semibold">Hex lab</h1>
      ) : (
        <ScreenHeader title="Hex lab" back={[]} />
      )}
      <nav className="mb-4 flex flex-wrap justify-center gap-2">
        {HEX_GAMES.map((game) => (
          <a
            key={game.id}
            href={routeHash([LAUNCHER_ROUTE.HEX, game.id])}
            className={cn(
              'rounded-full border px-3 py-1 text-sm',
              game.id === current.id && 'bg-game text-white',
            )}
          >
            {game.label}
          </a>
        ))}
      </nav>
      {current.id === 'mines' && <HexMines />}
      {current.id === 'sightlines' && <HexSightlines />}
      {current.id === 'sudoku' && <HexSudoku />}
      {current.id === 'two-tone' && <HexTwoTone />}
      {current.id === 'kakuro' && <HexKakuro />}
    </MenuScreen>
  )
}
