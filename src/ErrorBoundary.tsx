import { Component, type ReactNode } from 'react'
import Button from './ui/Button'

// Catches render errors below it. React has no hook for this, so it must be a class.
// React logs caught errors itself; componentDidCatch is only needed to report them elsewhere.
class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (!this.state.hasError) return this.props.children

    // Must not depend on the router or any context: the failure may come from them
    return (
      <main
        role="alert"
        className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center"
      >
        <h1 className="text-2xl font-bold sm:text-3xl">Щось пішло не так</h1>
        <p className="max-w-md text-gray-500">
          Спробуйте оновити сторінку. Якщо не допомогло, зайдіть трохи пізніше.
        </p>
        <Button onClick={() => window.location.reload()}>
          Оновити сторінку
        </Button>
      </main>
    )
  }
}

export default ErrorBoundary
