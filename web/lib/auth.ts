import { betterAuth } from "better-auth"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { MongoClient } from "mongodb"

const mongoUrl = process.env.MONGODB_URL

if (!mongoUrl) {
  throw new Error("MONGODB_URI is not configured")
}

const client = new MongoClient(mongoUrl)

const db = client.db("railwayDB")

export const auth = betterAuth({
  database: mongodbAdapter(db),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  user: {
    additionalFields: {
      role: {
        type: ["passenger", "operator", "admin"],
        required: false,
        defaultValue: "passenger",
        input: false,
      },
    },
  },
})
