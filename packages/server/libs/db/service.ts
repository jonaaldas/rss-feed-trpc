// @ts-nocheck
// External Dependencies
import * as mongoDB from "mongodb";
// Global Variables
export const collections: { feed?: mongoDB.Collection } = {};
// Initialize Connection
export async function connectToDatabase() {
  console.log("Running");
  const client: mongoDB.MongoClient = new mongoDB.MongoClient(
    process.env.DB_CONN_STRING!
  );

  await client.connect();

  const db: mongoDB.Db = client.db(process.env.DB_NAME);

  const gamesCollection: mongoDB.Collection = db.collection(
    process.env.GAMES_COLLECTION_NAME!
  );

  collections.feed = gamesCollection;

  console.log(
    `Successfully connected to database: ${db.databaseName} and collection: ${gamesCollection.collectionName}`
  );
}
