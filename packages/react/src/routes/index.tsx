import { createFileRoute } from '@tanstack/react-router'
import { FeedList } from '../components/feed-list'

export const Route = createFileRoute('/')({
  component: FeedList,
})
