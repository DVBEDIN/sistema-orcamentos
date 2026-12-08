import { IconArrowDownRight, IconArrowUpRight } from './Icons'

/**
 * Cartão de indicador do dashboard.
 *
 * Props:
 * - label: texto do indicador;
 * - value: valor principal já formatado;
 * - icon: componente de ícone;
 * - tone: variação de cor (indigo, sky, green ou amber);
 * - badge: { text, direction } — pequeno destaque (ex.: "+12");
 * - description: texto auxiliar abaixo do destaque.
 */
export default function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'indigo',
  badge,
  description,
}) {
  return (
    <article className={`stat-card tone-${tone}`}>
      <div className="stat-card-head">
        <span className="stat-card-label">{label}</span>
        <span className="stat-card-icon">
          <Icon size={20} />
        </span>
      </div>

      <p className="stat-card-value">{value}</p>

      {(badge || description) && (
        <div className="stat-card-meta">
          {badge && (
            <span className={`stat-badge ${badge.direction ?? 'neutral'}`}>
              {badge.direction === 'up' && <IconArrowUpRight size={12} />}
              {badge.direction === 'down' && <IconArrowDownRight size={12} />}
              {badge.text}
            </span>
          )}
          {description && (
            <span className="stat-description">{description}</span>
          )}
        </div>
      )}
    </article>
  )
}
