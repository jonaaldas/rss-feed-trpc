import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "../../utils/trpc";
import { Link } from "@tanstack/react-router";
import { Rss } from "lucide-react";

export function FeedList() {
  const trpc = useTRPC();
  const feedsQuery = useQuery(trpc.getAllFeeds.queryOptions());
  const [selectedFeedId] = useState<string | null>(null);

  const selectedFeed = feedsQuery.data?.find(feed => feed._id === selectedFeedId);

  if (!selectedFeed) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="text-center">
          <Rss className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h2 className="mt-4 text-lg font-medium">Select a feed</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Choose a feed from the sidebar to view its articles
          </p>
        </div>
      </div>
    );
  }

  // Create URL-friendly slugs
  const createSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">{selectedFeed.title}</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {selectedFeed.link} • {selectedFeed.itemCount} items • Last updated: {new Date(selectedFeed.lastBuildDate).toLocaleDateString()}
        </p>
      </div>
      
      <div className="grid gap-4">
        {selectedFeed.feedItems?.map((item: any, index: number) => {
          const feedSlug = createSlug(selectedFeed.title);
          const articleSlug = createSlug(item.title);
          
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
                    // @ts-ignore
                    feedId: selectedFeed._id, 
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
                    feedId: selectedFeed._id, 
                    itemIndex: index 
                  }}
                  className="ml-auto text-primary hover:underline"
                >
                  Read more →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}