import { useEffect, useRef, useState } from 'react'
import { IconAlertTriangle, IconClose } from './Icons'
import './ConfirmDialog.css'

/**
 * Modal de confirmação reutilizável.
 *
 * O componente não decide *quando* aparecer: quem o usa o renderiza de forma
 * condicional (`{algo && <ConfirmDialog ... />}`). Ao montar, o `<dialog>`
 * nativo é aberto com `showModal()`; ao desmontar, é fechado no cleanup do
 * efeito. Assim o estado que controla o modal fica no componente pai.
 *
 * Props:
 * - title, description: textos exibidos;
 * - confirmLabel, cancelLabel: rótulos dos botões;
 * - variant: 'danger' (padrão) ou 'primary', usada na classe do botão;
 * - onConfirm: chamado quando o usuário confirma;
 * - onClose: chamado ao cancelar, fechar no X, clicar no fundo ou teclar Esc.
 */
export default function ConfirmDialog({
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger',
  onConfirm,
  onClose,
}) {
  const dialogRef = useRef(null)
  const cancelButtonRef = useRef(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  async function handleConfirm() {
    setIsSubmitting(true)
    setSubmitError('')

    try {
      // Em caso de sucesso o componente pai desmonta o modal.
      // Em caso de erro, a mensagem fica visível aqui e o modal continua aberto.
      await onConfirm()
    } catch (error) {
      console.error(error)
      setSubmitError(
        error.message || 'Não foi possível concluir a ação. Tente novamente.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) {
      return undefined
    }

    if (!dialog.open) {
      dialog.showModal()
    }

    // Em ações destrutivas, o foco inicial fica no "Cancelar":
    // um Enter acidental não apaga nada.
    cancelButtonRef.current?.focus()

    return () => {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="confirm-modal"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-description"
      onCancel={(event) => {
        // O Esc é tratado pelo React, para que o componente pai saiba do
        // fechamento e desmonte o modal.
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        // Cliques no backdrop chegam com target igual ao próprio <dialog>.
        if (event.target === dialogRef.current) {
          onClose()
        }
      }}
    >
      <div className="confirm-modal-body">
        <span className={`confirm-modal-icon is-${variant}`} aria-hidden="true">
          <IconAlertTriangle size={22} />
        </span>

        <div className="confirm-modal-content">
          <h2 className="confirm-modal-title" id="confirm-modal-title">
            {title}
          </h2>
          <p className="confirm-modal-description" id="confirm-modal-description">
            {description}
          </p>

          {submitError && (
            <p className="confirm-modal-error" role="alert">
              {submitError}
            </p>
          )}
        </div>

        <button
          type="button"
          className="confirm-modal-close"
          onClick={onClose}
          aria-label="Fechar confirmação"
        >
          <IconClose size={18} />
        </button>
      </div>

      <footer className="confirm-modal-foot">
        <button
          ref={cancelButtonRef}
          type="button"
          className="btn btn-secondary"
          onClick={onClose}
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`btn btn-${variant}`}
          onClick={handleConfirm}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Aguarde…' : confirmLabel}
        </button>
      </footer>
    </dialog>
  )
}
