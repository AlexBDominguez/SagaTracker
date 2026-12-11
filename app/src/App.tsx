import { BrowserRouter, Route, Routes } from 'react-router'
import { AppLayout } from './components/layout/AppLayout'
import { HomePage } from './pages/HomePage'
import { LibraryPage, NotFoundPage, SagaDetailPage, SearchPage, SettingsPage } from './pages/PlaceholderPages'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="buscar" element={<SearchPage />} />
          <Route path="biblioteca" element={<LibraryPage />} />
          <Route path="ajustes" element={<SettingsPage />} />
          <Route path="saga/:id" element={<SagaDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
