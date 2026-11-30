import { MongoClient } from "mongodb";
import 'dotenv/config'

const mongodb_url = process.env.MONGODB_URL as string;

if (!mongodb_url) {
  throw new Error("MONGODB_URL environment variable is required");
}


const client = new MongoClient(mongodb_url);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

export const db = client.db('railwayDB')

