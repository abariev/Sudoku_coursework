import { Button } from '../Button/Button'

import styles from './NumberPanel.module.css'

export interface NumberPanelProps {
  usedCounts: Record<number, number>
  onNumberSelect: (value: number | null) => void
  disabled?: boolean
}

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

export const NumberPanel = ({
  usedCounts,
  onNumberSelect,
  disabled = false
}: NumberPanelProps) => {
  return (
    <div
      className={styles.panel}
      data-testid="number-panel"
      aria-label="Панель ввода цифр"
    >
      <strong>Введите число</strong>
      <div className={styles.buttons}>
        {DIGITS.map((digit) => (
          <Button
            key={digit}
            variant="secondary"
            disabled={disabled || (usedCounts[digit] ?? 0) >= 9}
            onClick={() => onNumberSelect(digit)}
          >
            {digit}
          </Button>
        ))}
        <Button
          variant="danger"
          disabled={disabled}
          onClick={() => onNumberSelect(null)}
        >
          Очистить
        </Button>
      </div>
    </div>
  )
}
