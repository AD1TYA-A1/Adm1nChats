import { NextResponse } from "next/server";
import clientPromise from "@/app/lib/mongodb";
import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import jwt from "jsonwebtoken";

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('token')?.value;

        if (!token) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const client = await clientPromise;
        const db = client.db("adminChat");

        const results = await db.collection("chats").aggregate([
            { $match: { receiver: new ObjectId(decoded.userId) } },
            { $sort: { date: -1 } },
            { $group: { _id: "$sender", latestStatus: { $first: "$status" } } },
            { $match: { latestStatus: "delivered" } }
        ]).toArray();

        const newMessageSenderIds = results.map(r => r._id.toString());

        return NextResponse.json({ success: true, newMessageSenderIds });
    } catch (error) {
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
}