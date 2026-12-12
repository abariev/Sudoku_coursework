import { useNavigate } from 'react-router-dom'

import { Button, Card } from '@sudoku-app/ui-library'

export const HomePage = () => {
  const navigate = useNavigate()

  return (
    <div className="stack home-page">
      <p className="eyebrow">Логика, внимание, спокойный темп</p>
      <h1>Судоку</h1>
      <p className="lead">
        Выберите сложность и начните новую партию. Прогресс и результат сохраняются в этом браузере.
      </p>

      <Card title="Новая партия">
        <p>В каждой строке, колонке и блоке 3×3 числа от 1 до 9 встречаются по одному разу.</p>
        <div className="difficulty-list">
          <Button onClick={() => navigate('/game/easy')}>Лёгкий уровень</Button>
          <Button variant="secondary" onClick={() => navigate('/game/medium')}>
            Средний уровень
          </Button>
          <Button variant="danger" onClick={() => navigate('/game/hard')}>
            Сложный уровень
          </Button>
        </div>
      </Card>
    </div>
  )
}
