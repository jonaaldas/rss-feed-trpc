import { initTRPC } from "@trpc/server";
import { fetchRssFeed } from "../utils/fetch-rss-feed";
import { z } from "zod";
import { collections } from "../libs/db/service";
import { H3Event } from "h3";

export const createContext = async (opts: H3Event) => {
  return {
    collections,
  };
};

export type Context = Awaited<ReturnType<typeof createContext>>;

export const t = initTRPC.context<Context>().create();

t.procedure.use((opts) => {
  opts.ctx;
  return opts.next();
});

// a collection of procedures
export const appRouter = t.router({
  fetchRssFeed: t.procedure.input(z.string()).mutation(async ({ input }) => {
    return await fetchRssFeed(input);
  }),
  new: t.procedure.input(z.url()).mutation(async ({ input, ctx }) => {
    try {
      const res = await fetchRssFeed(input);

      const feedDoc = {
        url: input,
        title: res.title,
        link: res.link,
        feedUrl: res.feedUrl,
        lastBuildDate: res.lastBuildDate,
        itemCount: res.items.length,
        feedItems: res.items,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await ctx.collections.feed?.insertOne(feedDoc);

      return {
        success: true,
        message: `Successfully saved feed with ${res.items.length} items`,
        feed: feedDoc,
      };
    } catch (error) {
      console.error("Error processing RSS feed:", error);
      throw new Error(`Failed to process RSS feed: ${error}`);
    }
  }),
  getAllFeeds: t.procedure.query(async ({ ctx }) => {
    const feeds = await ctx.collections.feed?.find({}).toArray();
    return feeds;
  }),
});

// Export your type definition for use in the adapter:
export type AppRouter = typeof appRouter;
