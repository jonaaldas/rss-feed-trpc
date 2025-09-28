import {
  MongoClient,
  ServerApiVersion,
  type Collection,
  type Db,
} from "mongodb";
// Replace the placeholder with your Atlas connection string
const uri = process.env.MONGO_URI!;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
let client: MongoClient | null = null;
let isConnected = false;

export default {
  async initDb() {
    try {
      // Reuse existing connection if available
      if (isConnected && client) {
        return client.db(process.env.DB_NAME!);
      }

      // Create new client if not exists
      if (!client) {
        client = new MongoClient(uri, {
          serverApi: {
            version: ServerApiVersion.v1,
            strict: true,
            deprecationErrors: true,
          },
        });
      }

      // Connect the client to the server
      await client.connect();
      const db = client.db(process.env.DB_NAME!);

      isConnected = true;
      return db;
    } catch (error) {
      console.error("MongoDB connection error:", error);
      throw new Error(`Failed to connect to MongoDB: ${error}`);
    }
  },

  async closeDb() {
    if (client) {
      await client.close();
      isConnected = false;
      client = null;
    }
  },

  async insertOne(db: Db, collectionName: string, doc: any) {
    console.log("Inserting one document to collection:", collectionName);
    try {
      const collection = db.collection(collectionName);
      const result = await collection.insertOne(doc);
      return result;
    } catch (error) {
      console.error("Error inserting document:", error);
      throw new Error(`Error inserting one item to collection: ${error}`);
    }
  },
};
