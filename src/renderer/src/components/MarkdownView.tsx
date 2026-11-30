import React, { useMemo } from 'react'
import { renderMarkdownWithMath } from '../engine/docParser'

interface MarkdownViewProps {
  content: string
  className?: string
}

export const MarkdownView: React.FC<MarkdownViewProps> = ({ content, className }) => {
  const html = useMemo(() => renderMarkdownWithMath(content || ''), [content])

  const handleClick = (e: React.MouseEvent<HTMLDivElement>): void => {
    const target = (e.target as HTMLElement).closest('a')
    if (target && target.href && /^https?:\/\//i.test(target.href)) {
      e.preventDefault()
      void window.api.openExternal(target.href)
    }
  }

  return (
    <div
      className={className ? `prose-compact ${className}` : 'prose-compact'}
      onClick={handleClick}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
