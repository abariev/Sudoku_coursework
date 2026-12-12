import {
  type Difficulty,
  isDifficulty
} from './sudoku'

export interface CompletedGameRecord {
  id: string
  difficulty: Difficulty
  elapsedSeconds: number
  errors: number
  completedAt: string
}

export const GAME_STORAGE_KEY = 'sudoku.completed-games'

const getStorage = (): Storage | null => {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return window.localStorage
  } catch {
    return null
  }
}

const isCompletedGameRecord = (value: unknown): value is CompletedGameRecord => {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const record = value as Record<string, unknown>

  return (
    typeof record.id === 'string' &&
    typeof record.difficulty === 'string' &&
    isDifficulty(record.difficulty) &&
    typeof record.elapsedSeconds === 'number' &&
    Number.isFinite(record.elapsedSeconds) &&
    record.elapsedSeconds >= 0 &&
    typeof record.errors === 'number' &&
    Number.isFinite(record.errors) &&
    record.errors >= 0 &&
    typeof record.completedAt === 'string'
  )
}

export const loadCompletedGames = (): CompletedGameRecord[] => {
  const storage = getStorage()

  if (storage === null) {
    return []
  }

  try {
    const savedValue = storage.getItem(GAME_STORAGE_KEY)

    if (savedValue === null) {
      return []
    }

    const parsed: unknown = JSON.parse(savedValue)

    return Array.isArray(parsed) ? parsed.filter(isCompletedGameRecord) : []
  } catch {
    return []
  }
}

export const saveCompletedGame = (record: CompletedGameRecord): void => {
  const storage = getStorage()

  if (storage === null) {
    return
  }

  try {
    const previousGames = loadCompletedGames().filter(
      (game) => game.id !== record.id
    )

    storage.setItem(
      GAME_STORAGE_KEY,
      JSON.stringify([record, ...previousGames])
    )
  } catch {
    // Storage is optional; a storage error must not interrupt a game.
  }
}
