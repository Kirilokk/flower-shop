import { Route, Routes } from 'react-router'
import Header from './Header'
import Hero from './Hero'
import Products from './Categories'
import AdminApp from './AdminApp'
import ToastProvider from './ToastProvider'
import CategoryPage from './CategoryPage'

function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Header />
              <Hero />
              <Products />
            </>
          }
        />
        <Route path="/category/:id" element={<CategoryPage />} />
        <Route path="/admin" element={<AdminApp />} />
      </Routes>
    </ToastProvider>
  )
}

export default App
