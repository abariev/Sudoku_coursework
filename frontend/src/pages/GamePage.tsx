import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import {
  Button,
  Card,
  type CellData,
  type CellPosition,
  NumberPanel,
  SudokuGrid
} from '@sudoku-app/ui-library'

import { GameStatusBar } from '../components/GameStatusBar'
import { saveCompletedGame } from '../game/storage'
import {
  type Difficulty,
  type GeneratedPuzzle,
  type SudokuValues,
  DIFFICULTY_LABELS,
  generatePuzzle,
  getConflictingCells,
  hasConflict,
  isDifficulty,
  isGameComplete
} from '../game/sudoku'

export interface GamePageProps {
  puzzleFactory?: (difficulty: Difficulty) => GeneratedPuzzle
}

type GameStatus = 'playing' | 'completed'

const confirmLeaveGame = (): boolean =>
  window.confirm(
    'При переходе на другую страницу текущая партия сбросится. Продолжить?'
  )

const makeGameId = (): string => {
  return (
    Date.now().toString(36) +
    '-' +
    Math.random().toString(36).slice(2, 9)
  )
}

export const GamePage = ({
  puzzleFactory = generatePuzzle
}: GamePageProps) => {
  const { difficulty: routeDifficulty = 'easy' } =
    useParams<{ difficulty: string }>()
  const navigate = useNavigate()
  const validRoute = isDifficulty(routeDifficulty)
  const difficulty = validRoute ? routeDifficulty : 'easy'
  const [game] = useState(() => puzzleFactory(difficulty))
  const [values, setValues] = useState<SudokuValues>(() =>
    game.puzzle.map((row) => [...row])
  )
  const [selectedCell, setSelectedCell] = useState<CellPosition | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [errors, setErrors] = useState(0)
  const [status, setStatus] = useState<GameStatus>('playing')
  const [message, setMessage] = useState('Выберите пустую ячейку, чтобы начать.')
  const resultSaved = useRef(false)

  useEffect(() => {
    if (status !== 'playing' || !validRoute) {
      return
    }

    const timerId = window.setInterval(() => {
      setElapsedSeconds((currentSeconds) => currentSeconds + 1)
    }, 1000)

    return () => window.clearInterval(timerId)
  }, [status, validRoute])

  useEffect(() => {
    if (status !== 'playing' || !validRoute) {
      return
    }

    const handleLinkClick = (event: MouseEvent): void => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      ) {
        return
      }

      const link = event.target.closest<HTMLAnchorElement>('a[href]')

      if (
        !link ||
        link.hasAttribute('download') ||
        (link.target && link.target.toLowerCase() !== '_self')
      ) {
        return
      }

      const next = new URL(link.href)
      const current = new URL(window.location.href)

      if (
        (next.protocol !== 'http:' && next.protocol !== 'https:') ||
        (next.origin === current.origin &&
          next.pathname === current.pathname &&
          next.search === current.search)
      ) {
        return
      }

      if (!confirmLeaveGame()) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    document.addEventListener('click', handleLinkClick, true)

    return () => document.removeEventListener('click', handleLinkClick, true)
  }, [status, validRoute])

  const conflicts = useMemo(() => getConflictingCells(values), [values])
  const grid = useMemo<CellData[][]>(
    () =>
      values.map((row, rowIndex) =>
        row.map((value, colIndex) => {
          const isInitial = game.puzzle[rowIndex][colIndex] !== null
          const cellState = isInitial
            ? 'initial'
            : value === null
              ? 'empty'
              : conflicts.has(String(rowIndex) + ':' + String(colIndex))
                ? 'conflict'
                : 'user'

          return { value, state: cellState }
        })
      ),
    [conflicts, game.puzzle, values]
  )
  const usedCounts = useMemo(() => {
    const counts: Record<number, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
      6: 0,
      7: 0,
      8: 0,
      9: 0
    }

    values.forEach((row, rowIndex) => {
      row.forEach((value, colIndex) => {
        const isSelectedCell =
          selectedCell?.row === rowIndex && selectedCell.col === colIndex

        if (value !== null && !isSelectedCell) {
          counts[value] += 1
        }
      })
    })

    return counts
  }, [selectedCell, values])

  const canEditSelectedCell =
    selectedCell !== null &&
    game.puzzle[selectedCell.row][selectedCell.col] === null
  const canEnterNumber = status === 'playing' && canEditSelectedCell

  const handleNumberSelect = (value: number | null): void => {
    if (!canEnterNumber || selectedCell === null) {
      setMessage('Сначала выберите пустую ячейку.')

      return
    }

    const { row, col } = selectedCell
    const nextValues = values.map((currentRow) => [...currentRow])

    if (value === null) {
      nextValues[row][col] = null
      setValues(nextValues)
      setMessage('Значение в ячейке очищено.')

      return
    }

    const conflict = hasConflict(values, row, col, value)

    nextValues[row][col] = value
    setValues(nextValues)

    if (conflict) {
      setErrors((currentErrors) => currentErrors + 1)
      setMessage('Конфликт: число уже есть в строке, столбце или блоке.')

      return
    }

    setMessage('Число внесено.')

    if (isGameComplete(nextValues)) {
      setStatus('completed')
      setMessage('Поздравляем! Судоку решено, результат сохранён.')

      if (!resultSaved.current) {
        resultSaved.current = true
        saveCompletedGame({
          id: makeGameId(),
          difficulty,
          elapsedSeconds,
          errors,
          completedAt: new Date().toISOString()
        })
      }
    }
  }

  if (!validRoute) {
    return (
      <div className="stack">
        <h1>Уровень сложности не найден</h1>
        <Button variant="secondary" onClick={() => navigate('/')}>
          Вернуться на главную
        </Button>
      </div>
    )
  }

  const filledCells = values.flat().filter((value) => value !== null).length

  return (
    <div className="stack game-page">
      <div className="game-heading">
        <div>
          <p className="eyebrow">Партия Судоку</p>
          <h1>Игровая партия: {DIFFICULTY_LABELS[difficulty]}</h1>
        </div>
        <span className="game-progress">{filledCells} / 81 заполнено</span>
      </div>

      <div className="game-layout">
        <section className="game-board-column" aria-label="Игровое поле">
          <div className="game-board-wrap">
            <SudokuGrid
              grid={grid}
              selectedCell={selectedCell}
              onCellSelect={(row, col) => {
                setSelectedCell({ row, col })
                setMessage(
                  'Выбрана строка ' +
                    String(row + 1) +
                    ', столбец ' +
                    String(col + 1) +
                    '.'
                )
              }}
            />
          </div>

          <p className="game-message" role="status" aria-live="polite">
            {message}
          </p>
        </section>

        <aside className="game-sidebar" aria-label="Информация о партии">
          <GameStatusBar
            difficulty={difficulty}
            elapsedSeconds={elapsedSeconds}
            errors={errors}
            status={status}
          />

          <NumberPanel
            usedCounts={usedCounts}
            disabled={!canEnterNumber}
            onNumberSelect={handleNumberSelect}
          />

          {status === 'completed' ? (
            <Card title="Партия завершена">
              <p>
                Время:{' '}
                {String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:
                {String(elapsedSeconds % 60).padStart(2, '0')} · Ошибок: {errors}
              </p>
              <Button onClick={() => navigate('/stats')}>
                Открыть статистику
              </Button>
            </Card>
          ) : null}

          <Button variant="secondary" onClick={() => navigate('/')}>
            Новая партия
          </Button>
        </aside>
      </div>
    </div>
  )
}