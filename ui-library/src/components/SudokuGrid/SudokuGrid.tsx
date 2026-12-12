import { type CellData, type CellPosition } from '../../types'

import styles from './SudokuGrid.module.css'

export interface SudokuGridProps {
  grid: CellData[][]
  selectedCell: CellPosition | null
  onCellSelect: (row: number, col: number) => void
}

export const SudokuGrid = ({
  grid,
  selectedCell,
  onCellSelect
}: SudokuGridProps) => {
  return (
    <div
      className={styles.board}
      role="grid"
      aria-label="Игровое поле Судоку"
      data-testid="sudoku-grid"
    >
      {grid.map((row, rowIndex) => (
        <div className={styles.row} role="row" key={rowIndex}>
          {row.map((cell, colIndex) => {
            const isSelected =
              selectedCell?.row === rowIndex && selectedCell.col === colIndex
            const valueLabel =
              cell.value === null
                ? 'пусто'
                : 'значение ' + String(cell.value)
            const selectedClass = isSelected ? styles.selected : ''

            return (
              <button
                type="button"
                role="gridcell"
                aria-label={
                  'Строка ' +
                  String(rowIndex + 1) +
                  ', столбец ' +
                  String(colIndex + 1) +
                  ', ' +
                  valueLabel
                }
                aria-selected={isSelected}
                className={[styles.cell, styles[cell.state], selectedClass]
                  .filter(Boolean)
                  .join(' ')}
                key={colIndex}
                onClick={() => onCellSelect(rowIndex, colIndex)}
              >
                {cell.value}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
