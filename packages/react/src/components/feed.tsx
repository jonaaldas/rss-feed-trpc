
import { useQuery } from '@tanstack/react-query';
import { useTRPC } from "../../utils/trpc";

export default function Feed() {
    const trpc = useTRPC();
    const greetingQuery = useQuery(trpc.getAllFeeds.queryOptions());

    return (
        <div className="space-y-4">
            {greetingQuery.data?.map((feed) => (
                <div 
                    key={feed._id} 
                    className="p-4 rounded-lg border border-border bg-card text-card-foreground hover:bg-accent/10 transition-colors"
                >
                    <h1 className="text-xl font-semibold">{feed.title}</h1>
                    <p className="text-sm text-muted-foreground mt-1">{feed.link}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                        {feed.itemCount} items • Last updated: {new Date(feed.lastBuildDate).toLocaleDateString()}
                    </p>
                </div>
            ))}
            {greetingQuery.data?.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                    No feeds available
                </div>
            )}
        </div>
    );
}