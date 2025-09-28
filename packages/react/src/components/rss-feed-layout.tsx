import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "../../utils/trpc";
import { Rss, Plus, RefreshCw } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "./mode-toggle";

export function RssFeedLayout() {
  const trpc = useTRPC();
  const feedsQuery = useQuery(trpc.getAllFeeds.queryOptions());
  const [selectedFeedId, setSelectedFeedId] = useState<string | null>(null);

  const selectedFeed = feedsQuery.data?.find(feed => feed._id === selectedFeedId);

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center justify-between px-4 py-2">
            <div className="flex items-center gap-2">
              <Rss className="h-5 w-5" />
              <span className="font-semibold">RSS Reader</span>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Your Feeds</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {feedsQuery.isLoading && (
                  <div className="px-3 py-2 text-sm text-muted-foreground">
                    Loading feeds...
                  </div>
                )}
                {feedsQuery.data?.map((feed) => (
                  <SidebarMenuItem key={feed._id}>
                    <SidebarMenuButton
                      onClick={() => setSelectedFeedId(feed._id)}
                      isActive={selectedFeedId === feed._id}
                    >
                      <Rss className="h-4 w-4" />
                      <span className="flex-1 truncate">{feed.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {feed.itemCount}
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
                {feedsQuery.data?.length === 0 && (
                  <div className="px-3 py-4 text-center text-sm text-muted-foreground">
                    No feeds added yet
                  </div>
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <div className="flex gap-2 px-2">
            <Button variant="outline" size="sm" className="flex-1">
              <Plus className="h-4 w-4 mr-1" />
              Add Feed
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => feedsQuery.refetch()}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>
      
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b px-6">
          <SidebarTrigger />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">
              {selectedFeed ? selectedFeed.title : "Select a feed"}
            </h1>
          </div>
          <ModeToggle />
        </header>
        
        <main className="flex-1 overflow-auto p-6">
          {!selectedFeed ? (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <Rss className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <h2 className="mt-4 text-lg font-medium">No feed selected</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Select a feed from the sidebar to view its items
                </p>
              </div>
            </div>
          ) : (
            <FeedItems feed={selectedFeed} />
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

function FeedItems({ feed }: { feed: any }) {
  if (!feed.feedItems || feed.feedItems.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No items in this feed</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">{feed.title}</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {feed.link} • {feed.itemCount} items • Last updated: {new Date(feed.lastBuildDate).toLocaleDateString()}
        </p>
      </div>
      
      <div className="grid gap-4">
        {feed.feedItems.map((item: any, index: number) => (
          <article 
            key={index} 
            className="rounded-lg border bg-card p-6 hover:bg-accent/5 transition-colors"
          >
            <h3 className="text-lg font-semibold mb-2">
              <a 
                href={item.link} 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:underline"
              >
                {item.title}
              </a>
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
              <a 
                href={item.link}
                target="_blank"
                rel="noopener noreferrer" 
                className="ml-auto text-primary hover:underline"
              >
                Read more →
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}