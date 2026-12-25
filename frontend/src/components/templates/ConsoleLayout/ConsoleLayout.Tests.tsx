import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, it } from 'vitest'
import ConsoleLayout from '.'

it('marks the open view', () => {
  render(
    <MemoryRouter>
      <ConsoleLayout navLabel="Views" items={[{ id: 'a', label: 'Overview' }]} current="a" title="Overview" account="x" logoutLabel="Out" onLogout={() => {}}>
        content
      </ConsoleLayout>
    </MemoryRouter>,
  )
  expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page')
})
