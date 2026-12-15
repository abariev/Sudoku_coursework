import {
  type Difficulty,
  DIFFICULTY_LABELS,
  generatePuzzle,
  getConflictingCells,
  hasConflict,
  isDifficulty,
  isGameComplete
} from './sudoku'

const createEmptyGrid = (): (number | null)[][] =>
  Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => null))

const hasAllDigits = (values: number[]): boolean => {
  return new Set(values).size === 9 && values.every((value) => value >= 1 && value <= 9)
}

describe('Sudoku game logic', () => {
  it.each([
    ['easy', 40],
    ['medium', 34],
    ['hard', 28]
  ] as Array<[Difficulty, number]>)(
    'generates a valid %s puzzle with %i clues',
    (difficulty, expectedClues) => {
      const { puzzle, solution } = generatePuzzle(difficulty, () => 0)
      const clues = puzzle.flat().filter((value) => value !== null)

      expect(clues).toHaveLength(expectedClues)
      expect(solution).toHaveLength(9)
      solution.forEach((row) => expect(hasAllDigits(row)).toBe(true))

      for (let index = 0; index < 9; index += 1) {
        expect(
          hasAllDigits(solution.map((row) => row[index]))
        ).toBe(true)
      }

      puzzle.forEach((row, rowIndex) => {
        row.forEach((value, colIndex) => {
          if (value !== null) {
            expect(value).toBe(solution[rowIndex][colIndex])
          }
        })
      })
    }
  )

  it('recognizes supported difficulty values and labels', () => {
    expect(isDifficulty('easy')).toBe(true)
    expect(isDifficulty('unknown')).toBe(false)
    expect(DIFFICULTY_LABELS.medium).toBe('Средний')
  })

  it('finds row, column and box conflicts and ignores empty cells', () => {
    const grid = createEmptyGrid()

    grid[0][0] = 5
    grid[0][4] = 5
    grid[3][0] = 7
    grid[6][0] = 7
    grid[1][1] = 8
    grid[2][2] = 8

    const conflicts = getConflictingCells(grid)

    expect(conflicts).toEqual(
      new Set(['0:0', '0:4', '3:0', '6:0', '1:1', '2:2'])
    )
    expect(conflicts.has('8:8')).toBe(false)
  })

  it('checks a proposed value against its row, column and box', () => {
    const grid = createEmptyGrid()

    grid[0][3] = 4
    grid[4][0] = 6
    grid[2][2] = 7

    expect(hasConflict(grid, 0, 0, 4)).toBe(true)
    expect(hasConflict(grid, 0, 0, 6)).toBe(true)
    expect(hasConflict(grid, 0, 0, 7)).toBe(true)
    expect(hasConflict(grid, 0, 0, 9)).toBe(false)
    expect(hasConflict(grid, 0, 0, 0)).toBe(false)
    expect(hasConflict(grid, 0, 0, 10)).toBe(false)
  })

  it('accepts a complete valid grid and rejects incomplete or invalid grids', () => {
    const solution = generatePuzzle('easy', () => 0).solution

    expect(isGameComplete(solution)).toBe(true)
    expect(isGameComplete(createEmptyGrid())).toBe(false)
    expect(isGameComplete(solution.slice(0, 8))).toBe(false)

    const duplicate = solution.map((row) => [...row])

    duplicate[0][0] = duplicate[0][1]
    expect(isGameComplete(duplicate)).toBe(false)

    const outOfRange = solution.map((row) => [...row])

    outOfRange[0][0] = 10
    expect(isGameComplete(outOfRange)).toBe(false)
  })
})
