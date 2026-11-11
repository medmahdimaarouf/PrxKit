import { composeStories } from '@storybook/react-vite'
import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { {{Name}} } from './{{Name}}'
import * as stories from './{{Name}}.stories'

describe('{{Name}}', () => {
  it('renders its children', () => {
    render(<{{Name}}>Hello</{{Name}}>)
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })

  it('merges a custom className and passes native props through', () => {
    render(
      <{{Name}} className="custom" data-testid="root">
        Hello
      </{{Name}}>,
    )
    expect(screen.getByTestId('root')).toHaveClass('pxt-{{name}}', 'custom')
  })

  it('forwards its ref', () => {
    const ref = createRef<HTMLDivElement>()
    render(<{{Name}} ref={ref}>Hello</{{Name}}>)
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
  })
})

describe('{{Name}} stories', () => {
  it.each(Object.entries(composeStories(stories)))('story "%s" renders', (_name, Story) => {
    const { container } = render(<Story />)
    expect(container).not.toBeEmptyDOMElement()
  })
})
