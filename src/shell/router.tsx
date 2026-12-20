import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { RequestPage } from '../features/request/request-page'
import { parseStage } from '../features/request/request'

const root = createRootRoute()
const requestRoute = createRoute({
  getParentRoute: () => root,
  path: '/',
  validateSearch: (params) => ({
    stage: typeof params.stage === 'string' ? parseStage(params.stage) : undefined,
  }),
  component: RequestPage,
})

export const router = createRouter({
  routeTree: root.addChildren([requestRoute]),
  basepath: new URL(import.meta.env.BASE_URL, document.baseURI).pathname,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
