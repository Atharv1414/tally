import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import './styles/site.scss'
import { App } from './App'
import { interceptLinks, upgradeHashLink } from './lib/router'

const upgraded = upgradeHashLink()
interceptLinks()

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)
// Prerendered pages hydrate; the dev server renders from scratch.
if (root.hasChildNodes() && !upgraded) hydrateRoot(root, app)
else createRoot(root).render(app)
