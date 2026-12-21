import { Plus } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { FieldLabel } from '../../../components/FieldRequirementBadge'
import { getFriendlyRequestError } from '../../../utils/requestError'
import { type PastoDropdown } from '../../animais/types/animal.types'
import { createPasto } from '../services/pastosService'
import { type Pasto, type PastoRequestDTO } from '../types/pastos.types'
import { PastoModalForm } from './PastoModalForm'

type PastoSelectProps = {
  value: number | string
  pastos: PastoDropdown[]
  isLoading: boolean
  disabled?: boolean
  error?: string
  onChange: (id: number) => void
  onCreated: (pasto: Pasto) => void
}

export function PastoSelect({ value, pastos, isLoading, disabled, error, onChange, onCreated }: PastoSelectProps) {
  const id = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const savingRef = useRef(false)
  const [isOpen, setIsOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  function closeModal() {
    if (savingRef.current) return
    setIsOpen(false)
    triggerRef.current?.focus()
  }

  async function handleCreate(data: PastoRequestDTO): Promise<string | void> {
    if (savingRef.current) return
    savingRef.current = true
    setIsSaving(true)
    try {
      const pasto = await createPasto(data)
      onCreated(pasto)
      onChange(pasto.id)
      setIsOpen(false)
      triggerRef.current?.focus()
    } catch (requestError) {
      return getFriendlyRequestError(requestError, 'Não foi possível salvar o pasto. Revise os dados e tente novamente.')
    } finally {
      savingRef.current = false
      setIsSaving(false)
    }
  }

  return (
    <div className="pasto-select-field">
      <label htmlFor={id}><FieldLabel requirement="required">Pasto</FieldLabel></label>
      <div className="pasto-select-controls">
        <select
          id={id}
          value={value || ''}
          onChange={(event) => onChange(Number(event.target.value))}
          disabled={isLoading || disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        >
          <option value="">{isLoading ? 'Carregando pastos...' : pastos.length === 0 ? 'Cadastre um pasto no +' : 'Selecione um pasto'}</option>
          {pastos.map((pasto) => <option key={pasto.id} value={pasto.id}>{pasto.nome}</option>)}
        </select>
        <button
          ref={triggerRef}
          type="button"
          className="secondary-action pasto-create-button"
          aria-label="Cadastrar novo pasto"
          aria-haspopup="dialog"
          title="Cadastrar novo pasto"
          disabled={isLoading || disabled}
          onClick={() => setIsOpen(true)}
        >
          <Plus size={20} aria-hidden="true" />
        </button>
      </div>
      {error && <small id={`${id}-error`}>{error}</small>}
      {isOpen && <PastoModalForm pasto={null} isSaving={isSaving} onClose={closeModal} onSubmit={handleCreate} />}
    </div>
  )
}
