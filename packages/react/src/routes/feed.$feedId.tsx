import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useTRPC } from '../../utils/trpc'
import { Rss } from 'lucide-react'

export const Route = createFileRoute('/feed/$feedId')({
  component: FeedView,
})

function FeedView() {
  const { feedId } = Route.useParams()
  const trpc = useTRPC()
  const feedsQuery = useQuery(trpc.getAllFeeds.queryOptions())
  
  const feed = feedsQuery.data?.find(f => f._id === feedId)
  
  if (!feed) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="text-center">
          <Rss className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h2 className="mt-4 text-lg font-medium">Feed not found</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            The requested feed could not be found.
          </p>
        </div>
      </div>
    )
  }

  // Create URL-friendly slugs
  const createSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">{feed.title}</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {feed.link} • {feed.itemCount} items • Last updated: {new Date(feed.lastBuildDate).toLocaleDateString()}
        </p>
      </div>
      
      <div className="grid gap-4">
        {feed.feedItems?.map((item: any, index: number) => {
          const feedSlug = createSlug(feed.title)
          const articleSlug = createSlug(item.title)
          
          return (
            <article 
              key={index} 
              className="rounded-lg border bg-card p-6 hover:bg-accent/5 transition-colors"
            >
              <h3 className="text-lg font-semibold mb-2">
                <Link 
                  to="/$feedSlug/$articleSlug"
                  params={{ 
                    feedSlug, 
                    articleSlug
                  }}
                  state={{ 
                    // @ts-ignore any
                    feedId: feed._id, 
                    itemIndex: index 
                  }}
                  className="hover:underline"
                >
                  {item.title}
                </Link>
              </h3>
              
              {item.contentSnippet && (
                <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
                  {item.contentSnippet}
                </p>
              )}
              
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                {item.pubDate && (
                  <time>{new Date(item.pubDate).toLocaleDateString()}</time>
                )}
                {item.creator && (
                  <span>By {item.creator}</span>
                )}
                <Link 
                  to="/$feedSlug/$articleSlug"
                  params={{ 
                    feedSlug, 
                    articleSlug
                  }}
                  state={{ 
                    // @ts-expect-error any
                    feedId: feed._id, 
                    itemIndex: index 
                  }}
                  className="ml-auto text-primary hover:underline"
                >
                  Read more →
                </Link>
              </div>
            </article>
          )
        })}
        
        {(!feed.feedItems || feed.feedItems.length === 0) && (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No articles available in this feed</p>
          </div>
        )}
      </div>
    </div>
  )
}