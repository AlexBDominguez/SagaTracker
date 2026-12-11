import { BrowserRouter, Route, Routes } from 'react-router'
import { AppLayout } from './components/layout/AppLayout'
import { HomePage } from './pages/HomePage'
import { LibraryPage } from './pages/LibraryPage'
import { NewSagaPage } from './pages/NewSagaPage'
import { NotFoundPage, SearchPage, SettingsPage } from './pages/PlaceholderPages'
import { SagaDetailPage } from './pages/SagaDetailPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="buscar" element={<SearchPage />} />
          <Route path="biblioteca" element={<LibraryPage />} />
          <Route path="ajustes" element={<SettingsPage />} />
          <Route path="nueva" element={<NewSagaPage />} />
          <Route path="saga/:id" element={<SagaDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
