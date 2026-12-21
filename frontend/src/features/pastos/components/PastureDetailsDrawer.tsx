import { Beef, CalendarDays, Edit3, Eye, LandPlot, NotebookText, PowerOff, Repeat2, X } from 'lucide-react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { formatarAreaEmAlqueiresPaulistas } from '../../../utils/area'
import { type PastoDetalhes, type PastoResumo } from '../types/pastos.types'
import { WeightDisplay } from '../../../components/WeightDisplay'
import { PastoAnimalsTable } from './PastoAnimalsTable'
import { StatusBadge } from './PastureCard'
import { DetailsSection } from '../../../components/DetailsSection'

type PastureDetailsDrawerProps = {
  pasto: PastoResumo
  detalhes: PastoDetalhes | null
  isLoading: boolean
  onClose: () => void
  onViewAnimals: (pasto: PastoResumo) => void
  onEdit: (pasto: PastoResumo) => void
  onDeactivate: (pasto: PastoResumo) => void
}

const numberFormatter = new Intl.NumberFormat('pt-BR')
const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
})

export function PastureDetailsDrawer({
  pasto,
  detalhes,
  isLoading,
  onClose,
  onViewAnimals,
  onEdit,
  onDeactivate,
}: PastureDetailsDrawerProps) {
  const detailPasto = detalhes?.pasto ?? pasto

  useEffect(() => {
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const modal = (
    <div className="animal-drawer-overlay" role="presentation" onMouseDown={onClose}>
      <section
        className="pasture-details-drawer details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pasture-drawer-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="pasture-drawer-header">
          <div>
            <span>Detalhes do pasto</span>
            <h2 id="pasture-drawer-title">{detailPasto.nome}</h2>
          </div>
          <StatusBadge status={detailPasto.statusOcupacao} />
          <button type="button" className="modal-close-button" onClick={onClose} aria-label="Fechar detalhes">
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="pasture-details-modal-body">
          <div className="pasture-details-primary">
            <div className="pasture-drawer-summary">
              <StatusBadge status={detailPasto.statusOcupacao} />
              <strong>{formatarAreaEmAlqueiresPaulistas(detailPasto.areaHectares)}</strong>
              <span>{detailPasto.tipoPastagem}</span>
            </div>

            <DetailsSection title="Dados do pasto" icon={LandPlot} tone="blue">
              <div className="pasture-drawer-info">
                <DrawerMetric icon={LandPlot} label="Area" value={formatarAreaEmAlqueiresPaulistas(detailPasto.areaHectares)} />
                <DrawerMetric icon={Beef} label="Animais alocados" value={numberFormatter.format(detailPasto.quantidadeAnimais)} />
                <DrawerMetric icon={CalendarDays} label="Data cadastro" value={formatDate(detailPasto.criadoEm)} />
                <DrawerMetric icon={LandPlot} label="Status cadastro" value={detailPasto.ativo ? 'Ativo' : 'Inativo'} />
              </div>
            </DetailsSection>

            <DetailsSection title="Observações" icon={NotebookText} tone="amber">
              <div className="pasture-drawer-notes">
                <p>{detailPasto.descricao || 'Sem observacoes cadastradas.'}</p>
              </div>
            </DetailsSection>
          </div>

          <div className="pasture-details-secondary">
            <DetailsSection title="Ocupação do pasto" icon={Beef} tone="violet" badge={`${numberFormatter.format(detailPasto.quantidadeAnimais)} ${detailPasto.quantidadeAnimais === 1 ? 'animal' : 'animais'}`} className="pasture-occupation">

              {isLoading ? (
                <p className="pasture-details-empty">Carregando animais alocados...</p>
              ) : detalhes?.animaisAlocados.length ? (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Categoria</th>
                        <th>Quantidade</th>
                        <th>Peso medio</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detalhes.animaisAlocados.map((grupo) => (
                        <tr key={grupo.categoria}>
                          <td>{grupo.categoria}</td>
                          <td>{numberFormatter.format(grupo.quantidade)}</td>
                          <td><WeightDisplay pesoKg={grupo.pesoMedio} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="pasture-details-empty">Nenhum animal ativo alocado neste pasto.</p>
              )}
            </DetailsSection>

            <DetailsSection title="Animais presentes" icon={Beef} tone="cyan">
              <PastoAnimalsTable pastoId={detailPasto.id} />
            </DetailsSection>

            <div className="pasture-drawer-actions">
              <button type="button" className="secondary-action" onClick={() => onViewAnimals(detailPasto)}>
                <Eye size={16} aria-hidden="true" />
                Visualizar animais
              </button>
              <button type="button" className="secondary-action" onClick={() => onEdit(detailPasto)}>
                <Edit3 size={16} aria-hidden="true" />
                Editar pasto
              </button>
              <button type="button" className="secondary-action" disabled title="Interface preparada para movimentacao">
                <Repeat2 size={16} aria-hidden="true" />
                Mover animal
              </button>
              <button type="button" className="danger-action" disabled={!detailPasto.ativo} onClick={() => onDeactivate(detailPasto)}>
                <PowerOff size={16} aria-hidden="true" />
                Desativar pasto
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )

  return createPortal(modal, document.body)
}

type DrawerMetricProps = {
  icon: typeof LandPlot
  label: string
  value: string
}

function DrawerMetric({ icon: Icon, label, value }: DrawerMetricProps) {
  return (
    <article>
      <Icon size={18} aria-hidden="true" />
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  )
}

function formatDate(value?: string) {
  if (!value) {
    return 'Nao informada'
  }

  return dateFormatter.format(new Date(value))
}
