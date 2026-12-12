export type Difficulty = 'easy' | 'medium' | 'hard'

export type SudokuValues = (number | null)[][]

export interface GeneratedPuzzle {
  puzzle: SudokuValues
  solution: number[][]
}

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Лёгкий',
  medium: 'Средний',
  hard: 'Сложный'
}

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const GROUPS = [0, 1, 2]
const CLUE_COUNTS: Record<Difficulty, number> = {
  easy: 40,
  medium: 34,
  hard: 28
}

const shuffle = <T>(values: readonly T[], random: () => number): T[] => {
  const shuffled = [...values]

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    const currentValue = shuffled[index]

    shuffled[index] = shuffled[swapIndex]
    shuffled[swapIndex] = currentValue
  }

  return shuffled
}

const shuffleBands = (random: () => number): number[] => {
  return shuffle(GROUPS, random).flatMap((band) =>
    shuffle(GROUPS, random).map((offset) => band * 3 + offset)
  )
}

const pattern = (row: number, col: number): number => {
  return (row * 3 + Math.floor(row / 3) + col) % 9
}

const cellKey = (row: number, col: number): string => {
  return String(row) + ':' + String(col)
}

export const isDifficulty = (value: string): value is Difficulty => {
  return value === 'easy' || value === 'medium' || value === 'hard'
}

export const generatePuzzle = (
  difficulty: Difficulty,
  random: () => number = Math.random
): GeneratedPuzzle => {
  const rows = shuffleBands(random)
  const cols = shuffleBands(random)
  const digits = shuffle(DIGITS, random)
  const solution = rows.map((row) =>
    cols.map((col) => digits[pattern(row, col)])
  )
  const puzzle: SudokuValues = solution.map((row) => [...row])
  const positions = shuffle(
    Array.from({ length: 81 }, (_, index) => index),
    random
  )

  positions.slice(0, 81 - CLUE_COUNTS[difficulty]).forEach((position) => {
    const row = Math.floor(position / 9)
    const col = position % 9

    puzzle[row][col] = null
  })

  return { puzzle, solution }
}

export const getConflictingCells = (grid: SudokuValues): Set<string> => {
  const groups = new Map<string, Array<{ row: number; col: number }>>()

  grid.forEach((row, rowIndex) => {
    row.forEach((value, colIndex) => {
      if (value === null) {
        return
      }

      const keys = [
        'row:' + String(rowIndex) + ':' + String(value),
        'column:' + String(colIndex) + ':' + String(value),
        'box:' +
          String(Math.floor(rowIndex / 3)) +
          ':' +
          String(Math.floor(colIndex / 3)) +
          ':' +
          String(value)
      ]

      keys.forEach((key) => {
        const cells = groups.get(key) ?? []

        cells.push({ row: rowIndex, col: colIndex })
        groups.set(key, cells)
      })
    })
  })

  const conflictingCells = new Set<string>()

  groups.forEach((cells) => {
    if (cells.length > 1) {
      cells.forEach(({ row, col }) => conflictingCells.add(cellKey(row, col)))
    }
  })

  return conflictingCells
}

export const hasConflict = (
  grid: SudokuValues,
  row: number,
  col: number,
  value: number
): boolean => {
  if (!Number.isInteger(value) || value < 1 || value > 9) {
    return false
  }

  for (let index = 0; index < 9; index += 1) {
    if (index !== col && grid[row]?.[index] === value) {
      return true
    }

    if (index !== row && grid[index]?.[col] === value) {
      return true
    }
  }

  const boxRow = Math.floor(row / 3) * 3
  const boxCol = Math.floor(col / 3) * 3

  for (let rowIndex = boxRow; rowIndex < boxRow + 3; rowIndex += 1) {
    for (let colIndex = boxCol; colIndex < boxCol + 3; colIndex += 1) {
      if (
        (rowIndex !== row || colIndex !== col) &&
        grid[rowIndex]?.[colIndex] === value
      ) {
        return true
      }
    }
  }

  return false
}

export const isGameComplete = (grid: SudokuValues): boolean => {
  if (grid.length !== 9 || grid.some((row) => row.length !== 9)) {
    return false
  }

  const isFull = grid.every((row) =>
    row.every((value) => typeof value === 'number' && value >= 1 && value <= 9)
  )

  return isFull && getConflictingCells(grid).size === 0
}
