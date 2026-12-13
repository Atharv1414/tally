import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { NOT_FOUND, pages } from './lib/meta'
import { setServerRoute } from './lib/router'

export { NOT_FOUND, pages }

export function render(route: string): string {
  setServerRoute(route)
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
