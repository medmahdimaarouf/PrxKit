import { forwardRef } from 'react'
import type { HTMLAttributes } from 'react'
import './{{Name}}.css'

export interface {{Name}}Props extends HTMLAttributes<HTMLDivElement> {
  /** Describe each prop here: it becomes the description in Storybook's controls table. */
  example?: boolean
}

/** One sentence on what {{Name}} is for. */
export const {{Name}} = forwardRef<HTMLDivElement, {{Name}}Props>(function {{Name}}(
  { example = false, className, children, ...rest },
  ref,
) {
  const classes = ['pxt-{{name}}', className].filter(Boolean).join(' ')
  return (
    <div {...rest} ref={ref} className={classes} data-example={example || undefined}>
      {children}
    </div>
  )
})
