import { createFileRoute } from '@tanstack/react-router'
import { RssFeedLayout } from '../components/rss-feed-layout'
export const Route = createFileRoute('/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <RssFeedLayout />
}
