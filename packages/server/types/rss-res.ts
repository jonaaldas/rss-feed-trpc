export interface FeedItem {
  title?: string;
  link: string;
  pubDate: string;
  author?: string;
  content: string;
  contentSnippet: string;
  id?: string;
  isoDate: string;
}

export interface Feed<U> {
  items: (U & FeedItem)[];
  link: string;
  feedUrl: string;
  title: string;
  lastBuildDate: string;
}
