import { BookOpen, Gamepad2 } from 'lucide-react'
import type { MediaType } from '../domain/types'

export function MediaIcon({ type, size = 16 }: { type: MediaType; size?: number }) {
  return type === 'book' ? (
    <BookOpen size={size} className="text-book" aria-label="Libro" />
  ) : (
    <Gamepad2 size={size} className="text-game" aria-label="Videojuego" />
  )
}
