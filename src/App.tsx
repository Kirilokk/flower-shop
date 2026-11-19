import { Route, Routes } from 'react-router'
import AdminPanel from './AdminPanel'
import AuthProvider from './AuthProvider'
import ToastProvider from './ToastProvider'
import CategoryPage from './CategoryPage'
import Home from './Home'
import Layout from './Layout'
import LoginForm from './LoginForm'
import NotFound from './NotFound'
import RequireAuth from './RequireAuth'

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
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
      </AuthProvider>
    </ToastProvider>
  )
}

export default App
