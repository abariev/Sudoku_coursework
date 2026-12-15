import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

import { AppRoutes } from './App'

describe('AppRoutes', () => {
  it('renders home and starts a game at the selected difficulty', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: 'Судоку' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Средний уровень' }))
    expect(
      screen.getByRole('heading', { name: 'Игровая партия: Средний' })
    ).toBeInTheDocument()
    expect(screen.getAllByRole('gridcell')).toHaveLength(81)
  })

  it('redirects an unauthenticated user from profile to login', () => {
    render(
      <MemoryRouter initialEntries={['/profile']}>
        <AppRoutes />
      </MemoryRouter>
    )

    expect(
      screen.getByRole('heading', { name: 'Вход в систему' })
    ).toBeInTheDocument()
  })

  it('renders a 404 page for an unknown route', () => {
    render(
      <MemoryRouter initialEntries={['/unknown-route']}>
        <AppRoutes />
      </MemoryRouter>
    )

    expect(
      screen.getByRole('heading', { name: '404 — Страница не найдена' })
    ).toBeInTheDocument()
  })
})
