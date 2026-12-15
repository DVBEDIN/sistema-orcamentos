import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import BudgetDocument from './BudgetDocument'
import { IconClose, IconPencil, IconPrinter } from './Icons'
import './FormModal.css'
import './BudgetViewModal.css'

/**
 * Visualização somente leitura de um orçamento.
 *
 * O conteúdo do documento é desenhado duas vezes:
 *
 * 1. dentro do `<dialog>`, para leitura na tela;
 * 2. em um portal preso ao `<body>`, escondido no CSS (`display: none`), que
 *    só aparece em `@media print`.
 *
 * Por que o portal? Ao imprimir, o CSS esconde todo o resto do `<body>` e
 * mostra apenas `.budget-print-root`. Isso evita que a sidebar, a topbar e o
 * próprio modal apareçam no PDF — e evita depender da posição do componente
 * na árvore do React.
 */
export default function BudgetViewModal({ budget, settings, onClose, onEdit }) {
  const dialogRef = useRef(null)

  // Abre o <dialog> nativo e fecha no cleanup (quando o pai desmonta o modal).
  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) {
      return undefined
    }

    if (!dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [])

  function handlePrint() {
    // O navegador usa o título da página como nome sugerido do PDF.
    // Restauramos logo depois de abrir o diálogo de impressão.
    const previousTitle = document.title
    document.title = `Orçamento ${budget.code}`

    try {
      window.print()
    } finally {
      document.title = previousTitle
    }
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        className="modal budget-view-modal"
        aria-labelledby="budget-view-title"
        aria-describedby="budget-view-subtitle"
        onCancel={(event) => {
          event.preventDefault()
          onClose()
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            onClose()
          }
        }}
      >
        <div className="budget-view">
          <header className="modal-head">
            <div>
              <p className="modal-eyebrow">Visualização</p>
              <h2 className="modal-title" id="budget-view-title">
                {budget.code}
              </h2>
              <p className="modal-subtitle" id="budget-view-subtitle">
                Confira o documento antes de imprimir ou salvar em PDF.
              </p>
            </div>

            <button
              type="button"
              className="modal-close"
              onClick={onClose}
              aria-label="Fechar visualização"
            >
              <IconClose size={20} />
            </button>
          </header>

          <div className="modal-body budget-view-body">
            <BudgetDocument budget={budget} settings={settings} />
          </div>

          <footer className="modal-foot budget-view-foot">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Fechar
            </button>

            <div className="budget-view-actions">
              {onEdit && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onEdit}
                >
                  <IconPencil size={16} />
                  Editar
                </button>
              )}
              <button
                type="button"
                className="btn btn-primary"
                onClick={handlePrint}
              >
                <IconPrinter size={17} />
                Imprimir / Salvar PDF
              </button>
            </div>
          </footer>
        </div>
      </dialog>

      {/* Cópia usada apenas na impressão. Fica fora da árvore visível. */}
      {createPortal(
        <div className="budget-print-root" aria-hidden="true">
          <BudgetDocument budget={budget} settings={settings} />
        </div>,
        document.body,
      )}
    </>
  )
}
