import { Children, cloneElement, isValidElement } from 'react'
import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from 'react'

/**
 * Component map for next-mdx-remote rendering of article body content.
 * All elements are inline-styled with HI design tokens (per CLAUDE.md: no Tailwind, no CSS modules).
 * Server-rendered — no 'use client' needed.
 */
export const mdxComponents = {
  h2: (props: ComponentPropsWithoutRef<'h2'>) => (
    <h2
      style={{
        fontFamily: 'var(--font-serif), Georgia, serif',
        fontSize: 'clamp(1.35rem, 5vw, 1.75rem)',
        fontWeight: 400,
        color: 'var(--navy)',
        lineHeight: 1.25,
        letterSpacing: '-0.3px',
        marginTop: '40px',
        marginBottom: '16px',
      }}
      {...props}
    />
  ),
  h3: (props: ComponentPropsWithoutRef<'h3'>) => (
    <h3
      style={{
        fontFamily: 'var(--font-sans), system-ui, sans-serif',
        fontSize: 'clamp(1.1rem, 4vw, 1.25rem)',
        fontWeight: 500,
        color: 'var(--navy)',
        lineHeight: 1.4,
        marginTop: '32px',
        marginBottom: '12px',
      }}
      {...props}
    />
  ),
  p: (props: ComponentPropsWithoutRef<'p'>) => (
    <p
      style={{
        fontSize: 'clamp(15px, 4.5vw, 17px)',
        lineHeight: 1.75,
        color: '#444440',
        fontWeight: 300,
        marginBottom: '20px',
      }}
      {...props}
    />
  ),
  ul: ({ children, ...props }: ComponentPropsWithoutRef<'ul'>) => (
    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px' }} {...props}>
      {children}
    </ul>
  ),
  // Tailwind preflight strips list markers, so numbers are drawn here. Each
  // <li> gets its position, and renders a numbered step instead of a dot.
  ol: ({ children, ...props }: ComponentPropsWithoutRef<'ol'>) => {
    const start = typeof props.start === 'number' ? props.start : 1
    let n = start - 1
    const items = Children.map(children, child => {
      if (!isValidElement(child)) return child
      n += 1
      return cloneElement(child as ReactElement<{ step?: number }>, { step: n })
    })
    return (
      <ol style={{ listStyle: 'none', padding: 0, margin: '0 0 28px', display: 'grid', gap: '14px' }} {...props}>
        {items}
      </ol>
    )
  },
  li: ({ step, children, ...props }: ComponentPropsWithoutRef<'li'> & { step?: number }) =>
    step !== undefined ? (
      <li style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }} {...props}>
        <span
          aria-hidden
          style={{
            flexShrink: 0,
            width: '30px',
            height: '30px',
            borderRadius: '50%',
            background: 'var(--navy)',
            color: 'white',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-serif), Georgia, serif',
            fontSize: '15px',
            marginTop: '1px',
          }}
        >
          {step}
        </span>
        <div style={{ fontSize: 'clamp(15px, 4.2vw, 16.5px)', lineHeight: 1.7, color: '#444440', fontWeight: 300, minWidth: 0 }}>
          {children}
        </div>
      </li>
    ) : (
      <li style={{ display: 'flex', gap: '12px', fontSize: 'clamp(15px, 4.2vw, 16.5px)', lineHeight: 1.7, color: '#444440', fontWeight: 300, marginBottom: '10px' }} {...props}>
        <span aria-hidden style={{ flexShrink: 0, width: '6px', height: '6px', borderRadius: '50%', background: 'var(--blue)', marginTop: '0.72em' }} />
        <div style={{ minWidth: 0 }}>{children}</div>
      </li>
    ),
  strong: (props: ComponentPropsWithoutRef<'strong'>) => (
    <strong
      style={{
        fontWeight: 500,
        color: 'var(--navy)',
      }}
      {...props}
    />
  ),
  em: (props: ComponentPropsWithoutRef<'em'>) => (
    <em
      style={{
        fontStyle: 'italic',
        color: '#666660',
      }}
      {...props}
    />
  ),
  a: ({ href, children, ...rest }: ComponentPropsWithoutRef<'a'> & { children?: ReactNode }) => {
    const isExternal = typeof href === 'string' && /^https?:\/\//.test(href)
    return (
      <a
        href={href}
        style={{
          color: 'var(--blue-mid)',
          textDecoration: 'underline',
        }}
        {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
      >
        {children}
      </a>
    )
  },
  blockquote: (props: ComponentPropsWithoutRef<'blockquote'>) => (
    <blockquote
      style={{
        borderLeft: '3px solid var(--blue-light)',
        paddingLeft: '20px',
        marginTop: '24px',
        marginBottom: '24px',
        fontStyle: 'italic',
        color: '#555550',
      }}
      {...props}
    />
  ),
  hr: (props: ComponentPropsWithoutRef<'hr'>) => (
    <hr
      style={{
        border: 'none',
        borderTop: '1px solid var(--sand)',
        marginTop: '32px',
        marginBottom: '32px',
      }}
      {...props}
    />
  ),
}
