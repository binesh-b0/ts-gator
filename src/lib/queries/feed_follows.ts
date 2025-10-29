import { feed_follows } from "src/schema";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { firstOrUndefined } from "src/utils";


export async function getAllFollows() {
    const follows = await db.query.feed_follows.findMany({
        with:{
            feed:true,
            user:true
        }
    })
    return follows
}

export async function getFeedFollowsForUser(user_id:string) {
    const follows = await db.query.feed_follows.findMany({
        where:eq(feed_follows.user_id,user_id),
        with:{
            user:true,
            feed:true
        }
    })
    return follows;
}

export async function getFeedFollowById(feedFollowId:string) {
    const feedFollow = await db.query.feed_follows.findFirst({
        where: eq(feed_follows.id, feedFollowId),
        with:{
            user:true,
            feed:true
        }
    })
    return feedFollow;
}


export async function createFeedFollow(
    user_id:string,
    feed_id:string,
) {
    const [newFollow] =await db.insert(feed_follows).values({
        user_id,
        feed_id
    }).returning();
    return await getFeedFollowById(newFollow.id);
 
}

export async function deleteFeedFollow(feed_id:string) {
    await db.delete(feed_follows).where(eq(feed_follows.feed_id,feed_id));
}
