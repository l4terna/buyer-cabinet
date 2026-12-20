import { BuildingsIcon } from '@phosphor-icons/react'
import type { RawOrderPayer } from '../../domain/order'
import { CopyButton } from '../../shared/ui/copy-button'

type PayerCardProps = {
  payer: RawOrderPayer
}

export function PayerCard({ payer }: PayerCardProps) {
  return (
    <section
      aria-label="Реквизиты покупателя и плательщика"
      className="surface-card animate-enter px-5 py-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
        <div className="flex items-center gap-2">
          <BuildingsIcon size={15} className="text-ink-muted" />
          <h2 className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
            Покупатель и плательщик
          </h2>
          {payer.isFictional && (
            <span className="rounded-full border border-line bg-subtle px-2 py-0.5 text-[11px] font-medium text-ink-muted">
              Учебные реквизиты
            </span>
          )}
        </div>
        <p className="text-[11px] text-ink-muted">{payer.note}</p>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-3 lg:grid-cols-[1.35fr_0.9fr_0.85fr_1.15fr_1.15fr]">
        <div className="col-span-2 min-w-0 lg:col-span-1">
          <dt className="text-[11px] text-ink-muted">Организация</dt>
          <dd className="mt-0.5 truncate text-sm font-semibold text-ink">{payer.name}</dd>
        </div>

        <div>
          <dt className="text-[11px] text-ink-muted">ИНН</dt>
          <dd className="mt-0.5 flex items-center gap-1">
            <span className="tabular font-mono text-[13px] font-medium text-ink">{payer.inn}</span>
            <CopyButton value={payer.inn} label="ИНН" />
          </dd>
        </div>

        <div>
          <dt className="text-[11px] text-ink-muted">КПП</dt>
          <dd className="mt-0.5 flex items-center gap-1">
            <span className="tabular font-mono text-[13px] font-medium text-ink">{payer.kpp}</span>
            <CopyButton value={payer.kpp} label="КПП" />
          </dd>
        </div>

        <div className="col-span-2 min-w-0 sm:col-span-1">
          <dt className="text-[11px] text-ink-muted">Адрес</dt>
          <dd className="mt-0.5 truncate text-[13px] text-ink-secondary" title={payer.address}>
            {payer.address}
          </dd>
        </div>

        <div className="col-span-2 min-w-0 sm:col-span-1">
          <dt className="text-[11px] text-ink-muted">Email для документов</dt>
          <dd className="mt-0.5 flex items-center gap-1">
            <a
              href={`mailto:${payer.email}`}
              className="truncate text-[13px] font-medium text-ink hover:text-accent"
            >
              {payer.email}
            </a>
            <CopyButton value={payer.email} label="email" />
          </dd>
        </div>
      </dl>
    </section>
  )
}
