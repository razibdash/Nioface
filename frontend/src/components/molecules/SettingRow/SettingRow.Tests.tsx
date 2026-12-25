import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import SettingRow from '.'

describe('SettingRow', () => {
  it('turns the choice the other way', () => {
    const onChange = vi.fn()
    render(<SettingRow label="Likes" checked onChange={onChange} />)

    fireEvent.click(screen.getByRole('switch', { name: 'Likes' }))

    expect(onChange).toHaveBeenCalledWith(false)
  })
})
