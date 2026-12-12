import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { NumberPanel } from './NumberPanel'

describe('NumberPanel', () => {
  it('calls back with a digit or clear and disables completed digits', async () => {
    const user = userEvent.setup()
    const handleSelect = jest.fn()

    render(<NumberPanel usedCounts={{ 5: 9 }} onNumberSelect={handleSelect} />)

    expect(screen.getByRole('button', { name: '5' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: '3' }))
    expect(handleSelect).toHaveBeenCalledWith(3)

    await user.click(screen.getByRole('button', { name: 'Очистить' }))
    expect(handleSelect).toHaveBeenCalledWith(null)
  })

  it('disables every control when no editable cell is selected', () => {
    render(
      <NumberPanel
        usedCounts={{}}
        disabled
        onNumberSelect={jest.fn()}
      />
    )

    expect(screen.getByRole('button', { name: '1' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Очистить' })).toBeDisabled()
  })
})
