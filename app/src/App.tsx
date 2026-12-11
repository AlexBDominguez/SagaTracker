function App() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-4xl font-extrabold tracking-tight">Saga Tracker</h1>
      <p className="text-muted">Esqueleto listo. Aquí irán tus sagas en curso.</p>
      <div className="flex gap-3 text-sm">
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-book">Libros</span>
        <span className="rounded-full border border-border bg-surface px-3 py-1 text-game">Juegos</span>
        <span className="rounded-full bg-accent px-3 py-1 font-semibold text-bg shadow-[0_0_16px] shadow-accent/50">
          Siguiente
        </span>
      </div>
    </main>
  )
}

export default App
