import { after, NextResponse } from "next/server";
import clientPromise from "@/app/lib/mongodb";
import { ObjectId } from "mongodb";

export async function POST(req) {
    try {

        const client = await clientPromise;
        const db = client.db("adminChat");

        const body = await req.json();

        const limitReached = await db.collection("apexResetLimit").findOne({
            user: new ObjectId(body.id)
        })
        // console.log(limitReached);

        if (limitReached) {
            return NextResponse.json({ success: false, message: "Too Many Requests" }, { status: 429 })
        }

        const userLimit = await db.collection("conversationsWithAPEX").findOneAndUpdate({
            user: new ObjectId(body.id), limit: { $gt: 0 }
        }, { $inc: { limit: -1 } },
            { returnDocument: after }
        )
        console.log(userLimit);


        if (userLimit == null) {
            await db.collection("apexResetLimit").insertOne({
                user: new ObjectId(body.id),
                createdAt: new Date()
            })
            await db.collection("conversationsWithAPEX").updateOne(
                { user: new ObjectId(body.id) },
                { $set: { limit: 9 } },
                { upsert: true }
            );
            return NextResponse.json({ success: false, message: "Too Many Requests (TTL doc Made)" }, { status: 429 })
        }


        return NextResponse.json({ success: true, limit: userLimit.limit }, { status: 200 })
    } catch (error) {
        // console.log(error);

        return NextResponse.json({ success: false, message: error.message }, { status: 500 })

    }

}