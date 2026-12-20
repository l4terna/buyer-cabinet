import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { parseStage } from '../domain/order'
import { OrderCabinetPage } from '../features/order-cabinet/order-cabinet-page'

const rootRoute = createRootRoute()

const cabinetRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: (params: Record<string, unknown>) => ({
    stage: parseStage(params.stage),
  }),
  component: OrderCabinetPage,
})

export const router = createRouter({
  routeTree: rootRoute.addChildren([cabinetRoute]),
  basepath: new URL(import.meta.env.BASE_URL, document.baseURI).pathname,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
