import { ArrowDown, ArrowUp, ImageUp, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { resizeImage } from '../lib/image'
import { Cover } from './Cover'
import { MediaIcon } from './MediaIcon'
import { emptyDraftItem, type DraftItem, type SagaDraft } from './sagaDraft'
import { buttonGhost, buttonPrimary, buttonSecondary, iconButton, inputClass } from './ui'

interface SagaFormProps {
  initial: SagaDraft
  submitLabel: string
  onSubmit: (draft: SagaDraft) => Promise<void>
  onCancel: () => void
}

export function SagaForm({ initial, submitLabel, onSubmit, onCancel }: SagaFormProps) {
  const [draft, setDraft] = useState(initial)
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)

  // Revoke preview object URLs on unmount.
  const itemsRef = useRef(draft.items)
  useEffect(() => {
    itemsRef.current = draft.items
  }, [draft.items])
  useEffect(() => () => itemsRef.current.forEach((i) => i.previewUrl && URL.revokeObjectURL(i.previewUrl)), [])

  const set = <K extends keyof SagaDraft>(key: K, value: SagaDraft[K]) => setDraft((d) => ({ ...d, [key]: value }))

  const updateItem = (key: string, changes: Partial<DraftItem>) =>
    setDraft((d) => ({ ...d, items: d.items.map((i) => (i.key === key ? { ...i, ...changes } : i)) }))

  const moveItem = (index: number, delta: -1 | 1) =>
    setDraft((d) => {
      const items = [...d.items]
      ;[items[index], items[index + delta]] = [items[index + delta], items[index]]
      return { ...d, items }
    })

  const removeItem = (item: DraftItem) => {
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
    setDraft((d) => ({ ...d, items: d.items.filter((i) => i.key !== item.key) }))
  }

  const addItem = () => setDraft((d) => ({ ...d, items: [...d.items, emptyDraftItem()] }))

  const setUpload = async (item: DraftItem, file: File | undefined) => {
    if (!file) return
    try {
      const blob = await resizeImage(file)
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
      updateItem(item.key, { coverBlob: blob, previewUrl: URL.createObjectURL(blob) })
    } catch {
      setError('No se pudo leer esa imagen.')
    }
  }

  const clearUpload = (item: DraftItem) => {
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
    updateItem(item.key, { coverBlob: undefined, previewUrl: undefined })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.name.trim()) return setError('Ponle un nombre a la saga.')
    if (!draft.items.some((i) => i.title.trim())) return setError('Añade al menos una entrega con título.')
    setError(undefined)
    setSaving(true)
    try {
      await onSubmit({ ...draft, name: draft.name.trim() })
    } catch (err) {
      console.error(err)
      setError('No se pudo guardar. Inténtalo de nuevo.')
      setSaving(false)
    }
  }

  const itemNoun = draft.mediaType === 'book' ? 'libro' : 'juego'

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8" noValidate>
      <section className="grid gap-5 rounded-2xl border border-border bg-surface/60 p-4 sm:p-5">
        <label className="grid gap-1.5">
          <span className="text-sm font-medium">Nombre de la saga</span>
          <input
            className={inputClass}
            value={draft.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="p. ej. Alas de Sangre"
            autoFocus
          />
        </label>

        <div className="grid gap-1.5">
          <span className="text-sm font-medium">Tipo</span>
          <div className="flex gap-2">
            {(['book', 'game'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => set('mediaType', type)}
                aria-pressed={draft.mediaType === type}
                className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  draft.mediaType === type
                    ? 'border-accent/60 bg-accent/10 text-text'
                    : 'border-border bg-surface-2 text-muted hover:text-text'
                }`}
              >
                <MediaIcon type={type} />
                {type === 'book' ? 'Libros' : 'Videojuegos'}
              </button>
            ))}
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={draft.isLinear}
            onChange={(e) => set('isLinear', e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[var(--color-accent)]"
          />
          <span className="text-sm">
            <span className="font-medium">Tiene un orden</span>
            <span className="block text-muted">
              Desmárcalo en sagas como Final Fantasy, donde cada entrega es independiente y no hay «siguiente».
            </span>
          </span>
        </label>
      </section>

      <section className="grid gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Entregas, en orden</h2>
        <ol className="grid gap-3">
          {draft.items.map((item, index) => (
            <li key={item.key} className="flex gap-3 rounded-2xl border border-border bg-surface/60 p-3">
              <div className="w-14 shrink-0 sm:w-16">
                <Cover
                  title={item.title || `${index + 1}`}
                  coverUrl={item.previewUrl ?? (item.coverUrl.trim() || undefined)}
                  mediaType={draft.mediaType}
                  visual="done"
                  size="fluid"
                />
              </div>

              <div className="grid min-w-0 flex-1 content-start gap-2">
                <div className="flex gap-2">
                  <input
                    className={inputClass}
                    value={item.title}
                    onChange={(e) => updateItem(item.key, { title: e.target.value })}
                    placeholder={`Título del ${itemNoun} ${index + 1}`}
                    aria-label={`Título de la entrega ${index + 1}`}
                  />
                  <input
                    className={`${inputClass} w-20 shrink-0`}
                    value={item.year}
                    onChange={(e) => updateItem(item.key, { year: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                    placeholder="Año"
                    inputMode="numeric"
                    aria-label={`Año de la entrega ${index + 1}`}
                  />
                </div>
                <div className="flex items-center gap-2">
                  {item.coverBlob ? (
                    <span className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-surface-2 px-3 py-2 text-sm text-muted">
                      <span className="truncate">Imagen subida</span>
                      <button type="button" onClick={() => clearUpload(item)} className="ml-auto hover:text-text" title="Quitar imagen">
                        <X size={14} />
                      </button>
                    </span>
                  ) : (
                    <input
                      className={inputClass}
                      value={item.coverUrl}
                      onChange={(e) => updateItem(item.key, { coverUrl: e.target.value })}
                      placeholder="URL de la portada (opcional)"
                      inputMode="url"
                      aria-label={`URL de portada de la entrega ${index + 1}`}
                    />
                  )}
                  <label className={`${iconButton} shrink-0 cursor-pointer`} title="Subir imagen">
                    <ImageUp size={16} />
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        void setUpload(item, e.target.files?.[0])
                        e.target.value = ''
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-1">
                <button type="button" className={iconButton} onClick={() => moveItem(index, -1)} disabled={index === 0} title="Subir">
                  <ArrowUp size={16} />
                </button>
                <button
                  type="button"
                  className={iconButton}
                  onClick={() => moveItem(index, 1)}
                  disabled={index === draft.items.length - 1}
                  title="Bajar"
                >
                  <ArrowDown size={16} />
                </button>
                <button
                  type="button"
                  className={`${iconButton} hover:text-red-400`}
                  onClick={() => removeItem(item)}
                  disabled={draft.items.length === 1}
                  title="Quitar"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ol>
        <button type="button" onClick={addItem} className={`${buttonSecondary} justify-self-start`}>
          <Plus size={16} />
          Añadir entrega
        </button>
      </section>

      {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={buttonGhost}>
          Cancelar
        </button>
        <button type="submit" disabled={saving} className={buttonPrimary}>
          {submitLabel}
        </button>
      </div>
    </form>
  )
}
