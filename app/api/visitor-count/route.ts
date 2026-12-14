import { NextResponse } from "next/server"
import mongoose from "mongoose"
import dbConnect from "@/lib/db"

// Visitor count is stored in MongoDB (collection "counters", _id "visitors").
// CounterAPI v1, used previously, was shut down and now answers 410 Gone.
const COUNTER_ID = "visitors"
// Starting value when the counter document does not exist yet.
const INITIAL_COUNT = 257

export const dynamic = "force-dynamic"

async function counters() {
  await dbConnect()
  return mongoose.connection.collection<{ _id: string; count: number; lastUpdated?: Date }>("counters")
}

export async function GET() {
  try {
    const doc = await (await counters()).findOne({ _id: COUNTER_ID })
    return NextResponse.json({ count: doc?.count ?? INITIAL_COUNT })
  } catch (error) {
    console.error("Error getting visitor count:", error)
    return NextResponse.json({ count: 0 }, { status: 500 })
  }
}

export async function POST() {
  try {
    const doc = await (await counters()).findOneAndUpdate(
      { _id: COUNTER_ID },
      // Pipeline update: atomic, and seeds the count at INITIAL_COUNT on first visit.
      [{ $set: { count: { $add: [{ $ifNull: ["$count", INITIAL_COUNT] }, 1] }, lastUpdated: "$$NOW" } }],
      { upsert: true, returnDocument: "after" },
    )
    return NextResponse.json({ count: doc?.count ?? 0, lastUpdated: doc?.lastUpdated })
  } catch (error) {
    console.error("Error incrementing visitor count:", error)
    return NextResponse.json({ count: 0 }, { status: 500 })
  }
}
