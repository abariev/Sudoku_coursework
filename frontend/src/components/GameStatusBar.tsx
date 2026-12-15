import { Card } from '@sudoku-app/ui-library'

import { formatDuration } from '../game/format'
import { type Difficulty, DIFFICULTY_LABELS } from '../game/sudoku'

export interface GameStatusBarProps {
  difficulty: Difficulty
  elapsedSeconds: number
  errors: number
  status: 'playing' | 'completed'
}

export const GameStatusBar = ({
  difficulty,
  elapsedSeconds,
  errors,
  status
}: GameStatusBarProps) => {
  return (
    <Card title="Текущая партия">
      <dl className="game-status">
        <div>
          <dt>Сложность</dt>
          <dd>{DIFFICULTY_LABELS[difficulty]}</dd>
        </div>
        <div>
          <dt>Время</dt>
          <dd>{formatDuration(elapsedSeconds)}</dd>
        </div>
        <div>
          <dt>Ошибки</dt>
          <dd>{errors}</dd>
        </div>
        <div>
          <dt>Статус</dt>
          <dd>{status === 'completed' ? 'Завершена' : 'В процессе'}</dd>
        </div>
      </dl>
    </Card>
  )
}
