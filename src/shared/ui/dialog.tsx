import { XIcon } from '@phosphor-icons/react'
import { useId, useRef, type ReactNode } from 'react'

type DialogProps = {
  title: string
  trigger: ReactNode
  children: ReactNode
}

export function Dialog({ title, trigger, children }: DialogProps) {
  const titleId = useId()
  const ref = useRef<HTMLDialogElement>(null)

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={title}
        className="payer-trigger flex min-h-11 items-center gap-2 font-medium hover:text-accent"
        onClick={() => ref.current?.showModal()}
      >
        {trigger}
      </button>
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        className="m-auto w-[min(420px,calc(100%-32px))] rounded-panel bg-canvas text-main shadow-xl backdrop:bg-black/35 max-[620px]:mt-auto max-[620px]:mb-0 max-[620px]:w-full max-[620px]:max-w-full max-[620px]:rounded-b-none max-[620px]:pb-[env(safe-area-inset-bottom)]"
        onClick={(event) => {
          if (event.target === event.currentTarget) ref.current?.close()
        }}
      >
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-xl font-semibold tracking-tight" id={titleId}>
              {title}
            </h2>
            <button
              type="button"
              className="close-dialog grid size-9 place-items-center text-muted hover:text-main"
              aria-label="Закрыть"
              onClick={() => ref.current?.close()}
            >
              <XIcon size={20} />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  )
}
