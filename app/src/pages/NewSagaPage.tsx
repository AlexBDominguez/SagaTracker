import { useNavigate } from 'react-router'
import { PageHeader } from '../components/PageHeader'
import { SagaForm } from '../components/SagaForm'
import { draftToItems, emptyDraft } from '../components/sagaDraft'
import { createSaga } from '../db/repo'

export function NewSagaPage() {
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Nueva saga" subtitle="Créala a mano: nombre, entregas en orden y portadas si quieres." />
      <SagaForm
        initial={emptyDraft()}
        submitLabel="Crear saga"
        onCancel={() => navigate(-1)}
        onSubmit={async (draft) => {
          const id = await createSaga(
            {
              name: draft.name,
              mediaType: draft.mediaType,
              isLinear: draft.isLinear,
              source: { provider: 'manual' },
            },
            draftToItems(draft.items),
          )
          navigate(`/saga/${id}`, { replace: true })
        }}
      />
    </div>
  )
}
