import { useState } from 'react'

import { Card } from '@sudoku-app/ui-library'

import { formatDuration } from '../game/format'
import { loadCompletedGames } from '../game/storage'
import { DIFFICULTY_LABELS } from '../game/sudoku'

export const StatsPage = () => {
  const [games] = useState(() => loadCompletedGames())
  const orderedGames = [...games].sort(
    (first, second) =>
      new Date(second.completedAt).getTime() -
      new Date(first.completedAt).getTime()
  )

  return (
    <div className="stack">
      <h1>Статистика</h1>
      {orderedGames.length === 0 ? (
        <Card title="История партий">
          <p>Завершённые партии появятся здесь. Результаты хранятся в этом браузере.</p>
        </Card>
      ) : (
        <Card title="Завершённые партии">
          <ol className="game-history">
            {orderedGames.map((game) => (
              <li key={game.id}>
                <strong>{DIFFICULTY_LABELS[game.difficulty]}</strong>
                <span>Время: {formatDuration(game.elapsedSeconds)}</span>
                <span>Ошибки: {game.errors}</span>
                <time dateTime={game.completedAt}>
                  {new Date(game.completedAt).toLocaleString('ru-RU')}
                </time>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </div>
  )
}
