import { useParams } from 'react-router'
import { EmptyState, PageHeader } from '../components/PageHeader'

// TEMPORARY: placeholder screens, replaced by the real ones in steps 5–9.

export function SearchPage() {
  return (
    <>
      <PageHeader title="Buscar" subtitle="Encuentra una saga de libros o videojuegos." />
      <EmptyState title="La búsqueda llegará pronto">Mientras tanto podrás crear sagas a mano.</EmptyState>
    </>
  )
}

export function LibraryPage() {
  return (
    <>
      <PageHeader title="Biblioteca" subtitle="Todas tus sagas." />
      <EmptyState title="Aún no tienes sagas">Busca una para empezar.</EmptyState>
    </>
  )
}

export function SettingsPage() {
  return (
    <>
      <PageHeader title="Ajustes" />
      <EmptyState title="Nada que ajustar todavía" />
    </>
  )
}

export function SagaDetailPage() {
  const { id } = useParams()
  return (
    <>
      <PageHeader title="Detalle de saga" subtitle={`id: ${id}`} />
      <EmptyState title="El detalle de saga llegará en el paso 5" />
    </>
  )
}

export function NotFoundPage() {
  return <EmptyState title="Esta página no existe" />
}
