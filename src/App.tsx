import { Route, Routes } from 'react-router'
import AdminApp from './AdminApp'
import ToastProvider from './ToastProvider'
import CategoryPage from './CategoryPage'
import Home from './Home'
import Layout from './Layout'
import NotFound from './NotFound'

function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="category/:id" element={<CategoryPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/admin" element={<AdminApp />} />
      </Routes>
    </ToastProvider>
  )
}

export default App
