import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { type CellData } from '../../types'

import { SudokuGrid } from './SudokuGrid'

const createGrid = (): CellData[][] =>
  Array.from({ length: 9 }, (_, rowIndex) =>
    Array.from({ length: 9 }, (_, colIndex): CellData => {
      if (rowIndex === 0 && colIndex === 0) {
        return { value: 1, state: 'initial' }
      }

      if (rowIndex === 0 && colIndex === 1) {
        return { value: 2, state: 'user' }
      }

      if (rowIndex === 0 && colIndex === 2) {
        return { value: 3, state: 'conflict' }
      }

      return { value: null, state: 'empty' }
    })
  )

describe('SudokuGrid', () => {
  it('renders all cells and distinguishes the cell states', () => {
    render(
      <SudokuGrid
        grid={createGrid()}
        selectedCell={null}
        onCellSelect={jest.fn()}
      />
    )

    expect(screen.getByRole('grid', { name: 'Игровое поле Судоку' })).toBeInTheDocument()
    expect(screen.getAllByRole('gridcell')).toHaveLength(81)
    expect(
      screen.getByRole('gridcell', {
        name: 'Строка 1, столбец 1, значение 1'
      })
    ).toHaveClass('initial')
    expect(
      screen.getByRole('gridcell', {
        name: 'Строка 1, столбец 2, значение 2'
      })
    ).toHaveClass('user')
    expect(
      screen.getByRole('gridcell', {
        name: 'Строка 1, столбец 3, значение 3'
      })
    ).toHaveClass('conflict')
    expect(
      screen.getByRole('gridcell', {
        name: 'Строка 1, столбец 4, пусто'
      })
    ).toHaveAttribute('aria-selected', 'false')
  })

  it('selects a cell and exposes the selected state', async () => {
    const user = userEvent.setup()
    const grid = createGrid()
    const handleSelect = jest.fn()
    const { rerender } = render(
      <SudokuGrid grid={grid} selectedCell={null} onCellSelect={handleSelect} />
    )
    const cell = screen.getByRole('gridcell', {
      name: 'Строка 1, столбец 4, пусто'
    })

    await user.click(cell)
    expect(handleSelect).toHaveBeenCalledWith(0, 3)

    rerender(
      <SudokuGrid
        grid={grid}
        selectedCell={{ row: 0, col: 3 }}
        onCellSelect={handleSelect}
      />
    )

    expect(cell).toHaveAttribute('aria-selected', 'true')
    expect(cell).toHaveClass('selected')
  })
})
