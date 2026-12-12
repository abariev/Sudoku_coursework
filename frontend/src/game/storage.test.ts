import {
  GAME_STORAGE_KEY,
  loadCompletedGames,
  saveCompletedGame
} from './storage'

describe('completed game storage', () => {
  beforeEach(() => {
    window.localStorage.clear()
    jest.restoreAllMocks()
  })

  it('returns an empty history when no result has been saved', () => {
    expect(loadCompletedGames()).toEqual([])
  })

  it('saves and reloads a completed game', () => {
    const record = {
      id: 'game-1',
      difficulty: 'easy' as const,
      elapsedSeconds: 125,
      errors: 2,
      completedAt: '2026-12-09T10:00:00.000Z'
    }

    saveCompletedGame(record)

    expect(loadCompletedGames()).toEqual([record])
  })

  it('replaces an older record with the same id and ignores malformed data', () => {
    window.localStorage.setItem(GAME_STORAGE_KEY, '{bad json')

    expect(loadCompletedGames()).toEqual([])

    const record = {
      id: 'game-1',
      difficulty: 'hard' as const,
      elapsedSeconds: 88,
      errors: 0,
      completedAt: '2026-12-09T10:00:00.000Z'
    }

    saveCompletedGame(record)

    expect(loadCompletedGames()).toEqual([record])
  })

  it('filters records with invalid fields', () => {
    window.localStorage.setItem(
      GAME_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'valid',
          difficulty: 'medium',
          elapsedSeconds: 20,
          errors: 0,
          completedAt: '2026-12-09T10:00:00.000Z'
        },
        { id: 'invalid', difficulty: 'expert', elapsedSeconds: -1 }
      ])
    )

    expect(loadCompletedGames()).toHaveLength(1)
    expect(loadCompletedGames()[0].id).toBe('valid')
  })

  it('does not throw when local storage refuses a write', () => {
    jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('Storage disabled')
      })

    expect(() =>
      saveCompletedGame({
        id: 'game-1',
        difficulty: 'easy',
        elapsedSeconds: 0,
        errors: 0,
        completedAt: '2026-12-09T10:00:00.000Z'
      })
    ).not.toThrow()
  })
})
