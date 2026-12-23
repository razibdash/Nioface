import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Accordion from '.'

describe('Accordion', () => {
  it('opens when the title is clicked', () => {
    render(<Accordion title="About">Hello</Accordion>)
    expect(screen.getByText('Hello')).not.toBeVisible()
    fireEvent.click(screen.getByText('About'))
    expect(screen.getByText('Hello')).toBeVisible()
  })
})
