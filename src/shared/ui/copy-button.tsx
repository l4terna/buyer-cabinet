import { CheckIcon, CopyIcon } from '@phosphor-icons/react'
import { useCopy } from '../hooks/use-copy'

type CopyButtonProps = {
  value: string
  label: string
  className?: string
}

export function CopyButton({ value, label, className = '' }: CopyButtonProps) {
  const { copied, copy } = useCopy()

  return (
    <button
      type="button"
      onClick={() => void copy(value)}
      aria-label={copied ? `${label} скопировано` : `Скопировать ${label}`}
      title={copied ? 'Скопировано' : `Скопировать ${label}`}
      className={`pressable inline-flex size-6 items-center justify-center rounded-md text-ink-muted hover:bg-subtle hover:text-ink ${className}`}
    >
      {copied ? (
        <CheckIcon size={13} weight="bold" className="animate-pop text-accent" />
      ) : (
        <CopyIcon size={13} />
      )}
    </button>
  )
}
