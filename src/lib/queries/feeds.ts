import { Feed, feeds, users } from "src/schema";
import { db } from "../db";
import { firstOrUndefined } from "src/utils";

export async function createFeed(user_id:string,name:string,url:string):Promise<Feed> {
    const result = await db.insert(feeds).values({
        name:name,
        url:url,
        user_id:user_id
    }).returning();

    const feed = firstOrUndefined(result);
    if (!feed) {
        throw new Error("Failed to create feed: result is undefined");
    }
    return feed;
    
}

export async function getAllFeeds() {
    const result = await db.query.feeds.findMany({
        with:{
            user:true
        }
    })
    return result
}