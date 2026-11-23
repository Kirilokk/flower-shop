import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import AuthProvider from './AuthProvider'
import ToastProvider from './ToastProvider'
import CategoryPage from './CategoryPage'
import Home from './Home'
import Layout from './Layout'
import NotFound from './NotFound'
import RequireAuth from './RequireAuth'


const AdminPanel = lazy(() => import('./AdminPanel'))
const LoginForm = lazy(() => import('./LoginForm'))

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Suspense
          fallback={
            <p className="p-16 text-center text-gray-500">Завантаження...</p>
          }
        >
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="category/:id" element={<CategoryPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route path="/admin/login" element={<LoginForm />} />
            <Route path="/admin" element={<RequireAuth />}>
              <Route index element={<AdminPanel />} />
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </ToastProvider>
  )
}

export default App
