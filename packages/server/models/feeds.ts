// External dependencies
import { ObjectId } from "mongodb";
import { FeedItem } from "types/rss-res";

export default class Feed {
  constructor(
    public url: string,
    public title: string,
    public link: string,
    public feedUrl: string,
    public lastBuildDate: string,
    public itemCount: number,
    public feedItems: FeedItem[],
    public createdAt: Date,
    public updatedAt: Date,
    public id?: ObjectId
  ) {}
}
// Class Implementation
