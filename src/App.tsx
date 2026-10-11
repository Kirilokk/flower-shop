import Header from './Header'
import Hero from './Hero'
import Products from './Categories'
import AdminApp from './AdminApp'
import ToastProvider from './ToastProvider'

function App() {
  const isAdminRoute = window.location.pathname === '/admin'

  return (
    <ToastProvider>
      {isAdminRoute ? (
        <AdminApp />
      ) : (
        <>
          <Header />
          <Hero />
          <Products />
        </>
      )}
    </ToastProvider>
  )
}

export default App
