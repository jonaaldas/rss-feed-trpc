import { Feed, FeedItem } from "../../types/rss-res";

export const saveToDb = async (collection: any, feed: Feed<FeedItem[]>) => {
  const doc = { ...feed };
  const result = await collection.insertOne(doc);
  console.log(`A document was inserted with the _id: ${result.insertedId}`);
};
