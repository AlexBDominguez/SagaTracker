import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState, PageHeader } from '../components/PageHeader'
import { buttonPrimary } from '../components/ui'

// TEMPORARY: placeholder screens, replaced by the real ones in steps 8–9.

export function SearchPage() {
  return (
    <>
      <PageHeader title="Buscar" subtitle="Encuentra una saga de libros o videojuegos." />
      <EmptyState title="La búsqueda llegará pronto">
        <p className="mb-4">Mientras tanto, puedes crear sagas a mano.</p>
        <Link to="/nueva" className={buttonPrimary}>
          <Plus size={16} />
          Crear saga manualmente
        </Link>
      </EmptyState>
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

export function NotFoundPage() {
  return <EmptyState title="Esta página no existe" />
}
