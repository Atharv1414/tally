import { items } from './sources'

export const SITE = 'https://atharv1414.github.io/tally'
export const GUIDES: [string, string, string][] = [
  ['installation', 'Installation', 'Add Tally components to a React project with the shadcn CLI or by copying two files. No runtime dependencies.'],
  ['theming', 'Theming', 'Every Tally colour, radius and timing is a CSS custom property with light and dark values. Override them anywhere.'],
]

export interface PageMeta {
  route: string
  title: string
  description: string
}

const HOME: PageMeta = {
  route: '/',
  title: 'Tally: accessible data-display components for React',
  description:
    'Accessible, animated data-display components for React dashboards: rolling numbers, sparklines, stat cards, meters and heatmaps. Copy and paste, or install with the shadcn CLI.',
}

export const pages: PageMeta[] = [
  HOME,
  ...GUIDES.map(([slug, title, description]) => ({ route: `/docs/${slug}`, title: `${title} | Tally`, description })),
  ...items
    .filter((i) => i.type === 'registry:ui')
    .map((i) => ({
      route: `/docs/${i.name}`,
      title: `${i.title}: accessible React component | Tally`,
      description: `${i.description} Copy and paste or install with the shadcn CLI. Light and dark themes, keyboard and screen-reader support.`,
    })),
]

export const NOT_FOUND: PageMeta = { route: '/404', title: 'Page not found | Tally', description: HOME.description }

export const metaFor = (route: string) => pages.find((p) => p.route === route) ?? NOT_FOUND
