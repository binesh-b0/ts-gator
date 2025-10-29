import { posts } from "src/schema";
import { db } from "../db";
import { firstOrUndefined } from "src/utils";
import { eq, inArray, sql } from "drizzle-orm";

export async function createPost(
    title:string,
    url:string,
    description:string,
    publishedAt:string,
    feedId:string
) {
    const result = await db.insert(posts).values({
        title,
        url,
        description,
        publishedAt: new Date(publishedAt),
        feed_id:feedId
    }).returning();
    return firstOrUndefined(result);
    
}

export async function getPostsForUser(user_id:string,limit:number=10) {
    const result = await db.query.posts.findMany({
        limit:limit,
        where:inArray(posts.feed_id,sql`(SELECT id FROM feeds WHERE user_id = ${user_id})`),
        orderBy:(posts,{desc}) => [desc(posts.publishedAt)],
    })
    return result;
}