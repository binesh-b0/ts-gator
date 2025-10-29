import { Feed, feeds, users } from "src/schema";
import { db } from "../db";
import { firstOrUndefined } from "src/utils";
import { eq, sql } from "drizzle-orm";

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
    console.log("1: ",feed)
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

export async function getFeedByUrl(url:string) {
    const result = await db.query.feeds.findFirst({
        where: eq(feeds.url,url)
        
    })
    return result;
}

export async function markFeedFetched(feed_id:string) {
    const currentTime = new Date();
    const result = await db.update(feeds).set({
        updatedAt:currentTime,
        lastFetchedAt:currentTime
    }).where(eq(feeds.id,feed_id));

    return result;
}

export async function getNextFeedToFetch() {
    const result: Feed[] = await db.query.feeds.findMany({
        orderBy:[
            sql`${feeds.lastFetchedAt} ASC NULLS FIRST`
        ],
        limit:1
    });
    return result[0];   
    };