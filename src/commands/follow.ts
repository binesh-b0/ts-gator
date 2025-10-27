import { readConfig } from "src/config"
import { createFeedFollow, deleteFeedFollow, getFeedFollowsForUser } from "src/lib/queries/feed_follows";
import { createFeed, getFeedByUrl } from "src/lib/queries/feeds";
import { getUserByName } from "src/lib/queries/users";
import { User } from "src/schema";

export async function handleFollow(_:string,user:User,...args:string[]) {
    if(args.length!==1) {
        throw new Error("Usage: follow <url>")
    }
    
    let feed = await getFeedByUrl(args[0]);
    if(!feed){
        feed = await createFeed(user.id,user.name,args[0]);
    }
    if(!feed){
        throw new Error("Feed not found or unable to create ");
    }
    const follows = await createFeedFollow(user.id,feed.id);
    console.log(follows);
}

export async function handleFollowing(_:string,user:User) {
    
    const feedFollows = await getFeedFollowsForUser(user.id);
    console.log("Following:")
    if(feedFollows.length===0){
        console.log("Not following any feeds");
    }
    for(const item of feedFollows){
        console.log(` - ${item.feed.name}: ${item.feed.url}`)
    }
}

export async function handleUnfollow(_:string,user:User,...args:string[]) {
    if(args.length!==1) {
        throw new Error("Usage: unfollow <url>")
    }

    const url = args[0]

    let feed = await getFeedByUrl(url)
    if(!feed) {
        throw new Error(`${url} not found in following`)
    }
    await deleteFeedFollow(feed.id);
    console.log(`Unfollowed`)
}
