import { createRootRoute, Outlet, Link } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TRPCProvider, useTRPC } from "../../utils/trpc";
import type { AppRouter } from "../../../server/trpc/router";
import { ThemeProvider } from "../components/theme-provider";
import { ModeToggle } from "../components/mode-toggle";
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

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;
function getQueryClient() {
  if (typeof window === "undefined") {
    return makeQueryClient();
  } else {
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}

function SidebarNav() {
  const trpc = useTRPC();
  const feedsQuery = useQuery(trpc.getAllFeeds.queryOptions());

  return (
    <>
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
                  <SidebarMenuButton asChild>
                    <Link to="/feed/$feedId" params={{ feedId: feed._id }}>
                      <Rss className="h-4 w-4" />
                      <span className="flex-1 truncate">{feed.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {feed.itemCount}
                      </span>
                    </Link>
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
    </>
  );
}

const RootLayout = () => {
  const queryClient = getQueryClient();
  const [trpcClient] = useState(() =>
    createTRPCClient<AppRouter>({
      links: [
        httpBatchLink({
          url: "/trpc",
        }),
      ],
    })
  );

  return (
    <>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <QueryClientProvider client={queryClient}>
          <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
            <SidebarProvider>
              <Sidebar>
                <SidebarNav />
              </Sidebar>
              <SidebarInset>
                <header className="flex h-14 items-center gap-4 border-b px-6">
                  <SidebarTrigger />
                  <div className="flex-1" />
                  <ModeToggle />
                </header>
                <main className="flex-1 overflow-auto">
                  <Outlet />
                </main>
              </SidebarInset>
            </SidebarProvider>
          </TRPCProvider>
        </QueryClientProvider>
      </ThemeProvider>
      <TanStackRouterDevtools />
    </>
  );
};

export const Route = createRootRoute({ component: RootLayout });
