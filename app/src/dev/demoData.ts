// TEMPORARY: visual demo data for the design step. Removed once Dexie data is wired in (step 5).
import type { SagaRowItem } from '../components/SagaRow'
import type { MediaType } from '../domain/types'

export interface DemoSaga {
  id: string
  name: string
  mediaType: MediaType
  lastActivityLabel: string
  items: SagaRowItem[]
}

export const demoSagas: DemoSaga[] = [
  {
    id: 'dune',
    name: 'Dune',
    mediaType: 'book',
    lastActivityLabel: 'hace 4 meses',
    items: [
      { id: 'd1', title: 'Dune', visual: 'done' },
      { id: 'd2', title: 'El mesías de Dune', visual: 'done' },
      { id: 'd3', title: 'Hijos de Dune', visual: 'next' },
      { id: 'd4', title: 'Dios emperador de Dune', visual: 'pending' },
      { id: 'd5', title: 'Herejes de Dune', visual: 'pending' },
      { id: 'd6', title: 'Casa capitular: Dune', visual: 'pending' },
    ],
  },
  {
    id: 'empyrean',
    name: 'Alas de Sangre',
    mediaType: 'book',
    lastActivityLabel: 'hace 3 días',
    items: [
      { id: 'e1', title: 'Alas de sangre', visual: 'done' },
      { id: 'e2', title: 'Alas de hierro', visual: 'next' },
      { id: 'e3', title: 'Alas de ónix', visual: 'pending' },
    ],
  },
  {
    id: 'gow',
    name: 'God of War',
    mediaType: 'game',
    lastActivityLabel: 'hace 1 año',
    items: [
      { id: 'g1', title: 'God of War', visual: 'done' },
      { id: 'g2', title: 'God of War II', visual: 'done' },
      { id: 'g3', title: 'Chains of Olympus', visual: 'skipped' },
      { id: 'g4', title: 'God of War III', visual: 'in_progress' },
      { id: 'g5', title: 'God of War (2018)', visual: 'pending' },
      { id: 'g6', title: 'God of War Ragnarök', visual: 'pending' },
    ],
  },
]
