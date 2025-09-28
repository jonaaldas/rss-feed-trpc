import { defineEventHandler, setHeader } from "h3";
import { readFile } from "fs/promises";
import { join } from "path";

export default defineEventHandler(async (event) => {
  const url = event.node.req.url || "";

  // Skip tRPC routes, API routes, and static assets
  if (
    url.startsWith("/trpc") ||
    url.startsWith("/api") ||
    url.startsWith("/assets") ||
    url.includes(".")
  ) {
    return;
  }

  try {
    const htmlPath = join(process.cwd(), "dist/react/index.html");
    const html = await readFile(htmlPath, "utf-8");

    setHeader(event, "Content-Type", "text/html");
    setHeader(event, "Cache-Control", "no-cache");

    return html;
  } catch (error) {
    console.error("Error serving React app:", error);
    return "React app not found. Make sure it's built in dist/react folder.";
  }
});
