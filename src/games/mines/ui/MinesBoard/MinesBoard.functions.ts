export function hexNoteEdges({
  columns,
  rows,
  cell,
  caged,
}: {
  columns: number
  rows: number
  cell: number
  caged: (cell: number) => boolean
}) {
  const row = Math.floor(cell / columns)
  const column = cell % columns
  const shift = row % 2
  return [
    [row - 1, column + shift],
    [row, column + 1],
    [row + 1, column + shift],
    [row + 1, column + shift - 1],
    [row, column - 1],
    [row - 1, column + shift - 1],
  ].map(
    ([r, c]) =>
      r < 0 || r >= rows || c < 0 || c >= columns || !caged(r * columns + c),
  )
}
