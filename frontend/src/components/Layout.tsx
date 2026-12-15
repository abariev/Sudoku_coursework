import { NavLink, Outlet, useLocation } from 'react-router-dom'

import { Button } from '@sudoku-app/ui-library'

export interface LayoutProps {
  isAuthenticated: boolean
  onToggleAuth: () => void
}

export const Layout = ({ isAuthenticated, onToggleAuth }: LayoutProps) => {
  const { pathname } = useLocation()
  const mainClassName = pathname.startsWith('/game/')
    ? 'main main--game'
    : 'main'

  return (
    <div className="layout">
      <header className="header">
        <NavLink className="brand" to="/" aria-label="Судоку — главная">
          <span className="brand-mark">9</span>
          <span>Судоку</span>
        </NavLink>
        <nav className="nav" aria-label="Основная навигация">
          <NavLink to="/" end>
            Главная
          </NavLink>
          <NavLink to="/game/easy">Игра</NavLink>
          <NavLink to="/stats">Статистика</NavLink>
          <NavLink to="/rules">Правила</NavLink>
          <NavLink to="/profile">Профиль</NavLink>
        </nav>
        <Button variant="secondary" onClick={onToggleAuth}>
          {isAuthenticated ? 'Выйти (авторизован)' : 'Войти (гость)'}
        </Button>
      </header>

      <main className={mainClassName}>
        <Outlet />
      </main>

      <footer className="footer">
        Судоку · MVP курсового проекта
      </footer>
    </div>
  )
}
