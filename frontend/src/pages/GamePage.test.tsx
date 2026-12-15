import '@testing-library/jest-dom'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import { loadCompletedGames } from '../game/storage'
import {
  type Difficulty,
  type GeneratedPuzzle,
  generatePuzzle
} from '../game/sudoku'

import { GamePage } from './GamePage'
import { StatsPage } from './StatsPage'

interface DemoPuzzle extends GeneratedPuzzle {
  extraBlank: { row: number; col: number }
}

const createDemoPuzzle = (difficulty: Difficulty): DemoPuzzle => {
  const { solution } = generatePuzzle(difficulty, () => 0)
  const puzzle = solution.map((row) => [...row])
  let extraBlank: { row: number; col: number } | null = null

  for (let row = 1; row < solution.length && extraBlank === null; row += 1) {
    for (let col = 0; col < solution[row].length; col += 1) {
      if (solution[row][col] === solution[0][2]) {
        extraBlank = { row, col }
        break
      }
    }
  }

  if (extraBlank === null) {
    throw new Error('The generated solution must contain every digit in each column.')
  }

  puzzle[0][0] = null
  puzzle[0][1] = null
  puzzle[extraBlank.row][extraBlank.col] = null

  return { puzzle, solution, extraBlank }
}

const renderGame = () =>
  render(
    <MemoryRouter initialEntries={['/game/easy']}>
      <Routes>
        <Route
          path="/game/:difficulty"
          element={<GamePage puzzleFactory={createDemoPuzzle} />}
        />
        <Route path="/stats" element={<StatsPage />} />
      </Routes>
    </MemoryRouter>
  )

describe('GamePage main scenario', () => {
  beforeEach(() => {
    window.localStorage.clear()
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('accepts input, reports and clears a conflict, completes the game and saves history', async () => {
    const user = userEvent.setup({
      advanceTimers: (milliseconds) => jest.advanceTimersByTime(milliseconds)
    })
    const demoPuzzle = createDemoPuzzle('easy')

    renderGame()

    expect(
      screen.getByRole('heading', { name: 'Игровая партия: Лёгкий' })
    ).toBeInTheDocument()

    const numberPanel = within(screen.getByTestId('number-panel'))

    expect(numberPanel.getByRole('button', { name: '1' })).toBeDisabled()

    const firstCell = screen.getByRole('gridcell', {
      name: 'Строка 1, столбец 1, пусто'
    })

    await user.click(firstCell)

    const conflictingValue = demoPuzzle.solution[0][2]

    await user.click(
      numberPanel.getByRole('button', { name: String(conflictingValue) })
    )

    expect(screen.getByRole('status')).toHaveTextContent('Конфликт')
    expect(screen.getByText('Ошибки').nextElementSibling).toHaveTextContent('1')
    expect(firstCell.className).toMatch(/conflict/)

    await user.click(numberPanel.getByRole('button', { name: 'Очистить' }))
    expect(firstCell).toHaveAttribute(
      'aria-label',
      'Строка 1, столбец 1, пусто'
    )

    await user.click(
      numberPanel.getByRole('button', {
        name: String(demoPuzzle.solution[0][0])
      })
    )
    await user.click(
      screen.getByRole('gridcell', {
        name: 'Строка 1, столбец 2, пусто'
      })
    )
    await user.click(
      numberPanel.getByRole('button', {
        name: String(demoPuzzle.solution[0][1])
      })
    )

    const extraCellName =
      'Строка ' +
      String(demoPuzzle.extraBlank.row + 1) +
      ', столбец ' +
      String(demoPuzzle.extraBlank.col + 1) +
      ', пусто'

    await user.click(screen.getByRole('gridcell', { name: extraCellName }))
    await user.click(
      numberPanel.getByRole('button', {
        name: String(
          demoPuzzle.solution[demoPuzzle.extraBlank.row][demoPuzzle.extraBlank.col]
        )
      })
    )

    expect(screen.getByRole('status')).toHaveTextContent('результат сохранён')
    expect(loadCompletedGames()).toHaveLength(1)
    expect(loadCompletedGames()[0]).toMatchObject({
      difficulty: 'easy',
      errors: 1
    })

    await user.click(screen.getByRole('button', { name: 'Открыть статистику' }))
    expect(
      screen.getByRole('heading', { name: 'Статистика' })
    ).toBeInTheDocument()
    expect(screen.getByText('Время: 00:00')).toBeInTheDocument()
    expect(screen.getByText('Ошибки: 1')).toBeInTheDocument()
  })
})
