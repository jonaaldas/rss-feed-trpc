import { defineEventHandler, readRawBody, setHeader } from "h3";
import { appRouter } from "../../../trpc/router";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { collections, connectToDatabase } from "../../../libs/db/service";

export default defineEventHandler(async (event) => {
  console.log("RUNNING from server/routes/trpc/[...].ts");
  await connectToDatabase();
  const url = new URL(
    event.node.req.url || "",
    `http://${event.node.req.headers.host}`
  );

  const response = await fetchRequestHandler({
    endpoint: "/trpc",
    req: new Request(url, {
      method: event.node.req.method,
      headers: event.node.req.headers as HeadersInit,
      body:
        event.node.req.method !== "GET" && event.node.req.method !== "HEAD"
          ? await readRawBody(event)
          : undefined,
    }),
    router: appRouter,
    createContext: () => ({
      collections: {
        feed: collections.feed,
      },
    }),
  });

  // Set response headers
  response.headers.forEach((value, key) => {
    setHeader(event, key, value);
  });

  // Return response body
  return response.body ? await response.text() : null;
});
