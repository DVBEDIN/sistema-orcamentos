const statusConfig = {
  aprovado: { label: 'Aprovado', className: 'is-approved' },
  pendente: { label: 'Pendente', className: 'is-pending' },
  recusado: { label: 'Recusado', className: 'is-rejected' },
}

// O banco guarda os status em inglês; os nomes em português continuam
// aceitos por compatibilidade. Os dois formatos usam a mesma configuração visual.
const statusAliases = {
  approved: 'aprovado',
  pending: 'pendente',
  rejected: 'recusado',
}

/**
 * Selo visual de status do orçamento.
 * Aceita `pending`/`approved`/`rejected` (banco) e também
 * `pendente`/`aprovado`/`recusado` por compatibilidade.
 */
export default function StatusBadge({ status }) {
  const key = statusAliases[status] ?? status
  const config = statusConfig[key] ?? {
    label: status,
    className: 'is-neutral',
  }

  return (
    <span className={`status-badge ${config.className}`}>
      <span className="status-dot" aria-hidden="true" />
      {config.label}
    </span>
  )
}
