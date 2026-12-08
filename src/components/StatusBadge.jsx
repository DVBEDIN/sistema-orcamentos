const statusConfig = {
  aprovado: { label: 'Aprovado', className: 'is-approved' },
  pendente: { label: 'Pendente', className: 'is-pending' },
  recusado: { label: 'Recusado', className: 'is-rejected' },
}

/**
 * Selo visual de status do orçamento.
 * Recebe o status "cru" do dado (aprovado, pendente, recusado) e resolve
 * o texto e a cor correspondentes.
 */
export default function StatusBadge({ status }) {
  const config = statusConfig[status] ?? {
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
