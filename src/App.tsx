import Header from './Header'
import Hero from './Hero'
import Products from './Categories'
import AdminApp from './AdminApp'

function App() {
  const isAdminRoute = window.location.pathname === '/admin'

  if (isAdminRoute) {
    return <AdminApp />
  }

  return (
    <>
      <Header />
      <Hero />
      <Products />
    </>
  )
}

export default App
