import { XMLParser } from "fast-xml-parser";
import { createFeedFollow } from "src/lib/queries/feed_follows";
import { createFeed, getAllFeeds, getNextFeedToFetch, markFeedFetched } from "src/lib/queries/feeds";
import { createPost, getPostsForUser } from "src/lib/queries/posts";
import { Feed, User } from "src/schema";

export type RSSFeed = {
    channel: {
        title: string;
        link: string;
        description: string;
        item: RSSItem[];
    };
};

export type RSSItem = {
    title: string;
    link: string;
    description: string;
    pubDate: string;
};

export async function fetchFeed(feedURL: string) {
    const res = await fetch(feedURL, {
        headers: {
            "User-Agent": "gator",
            accept: "application/rss+xml",
        },
    });
    if (!res.ok) {
        throw new Error(`failed to fetch feed: ${res.status} ${res.statusText}`);
    }

    const xml = await res.text();
    const parser = new XMLParser();
    let result = parser.parse(xml);

    const channel = result.rss?.channel;
    if (!channel) {
        throw new Error("failed to parse channel");
    }

    if (
        !channel ||
        !channel.title ||
        !channel.link ||
        !channel.description ||
        !channel.item
    ) {
        throw new Error("failed to parse channel");
    }

    const items: any[] = Array.isArray(channel.item)
        ? channel.item
        : [channel.item];

    const rssItems: RSSItem[] = [];

    for (const item of items) {
        if (!item.title || !item.link || !item.description || !item.pubDate) {
            continue;
        }

        rssItems.push({
            title: item.title,
            link: item.link,
            description: item.description,
            pubDate: item.pubDate,
        });
    }

    const rss: RSSFeed = {
        channel: {
            title: channel.title,
            link: channel.link,
            description: channel.description,
            item: rssItems,
        },
    };

    return rss;
}

function parseDuration(durationStr: string): number {
    const regex = /^(\d+)(ms|s|m|h)$/;
    const match = durationStr.match(regex);
    if (!match) {
        throw new Error(`Invalid duration format: ${durationStr}`);
    }
    const value = parseInt(match[1], 10);
    const unit = match[2];
    
    console.log("Collecting feeds every ", durationStr);
    switch (unit) {
        case 'ms':
            return value;
        case 's':
            return value * 1000;
        case 'm':
            return value * 60 * 1000;
        case 'h':
            return value * 60 * 60 * 1000;
        default:
            throw new Error(`Unknown time unit: ${unit}`);
    }

}

function validateDate(dateStr: string): Date {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
        throw new Error(`Invalid date format: ${dateStr}`);
    }
    return date;
}

export async function scrapeFeeds() {
    const feed = await getNextFeedToFetch();
    if (!feed) {
        console.log("No feeds to fetch");
        return;
    }
    await markFeedFetched(feed.id);
    const feedData = await fetchFeed(feed.url);
    
    console.log(`Fetched ${feedData.channel.item.length} items from ${feed.url} \n`);
    console.log(feedData.channel.title)
    console.log(feedData.channel.description)
    console.log(feedData.channel.link)
    for (const item of feedData.channel.item) {
        await createPost(
                item.title,
                item.link,
                item.description,
                validateDate(item.pubDate).toISOString(),
                feed.id
            );
    //     console.log("Title:", item.title);
    //     console.log("Link:", item.link);
    //     console.log("Published at:", item.pubDate);
    //     console.log(`- ${item.title}`);
    //     console.log(`  \x1b[3m${item.link}\x1b[23m`);
    //     console.log(`  Published at: ${item.pubDate}\n`);
    }
}

export async function handleBrowse(_: string, user: User, ...args: string[]) {
    let limit = args.length === 1 ? Number.parseInt(args[0], 10) || 2 : 2;
    const posts = await getPostsForUser(user.id, limit);
    if (posts.length === 0) {
        console.log("No posts found");
        return;
    }
    console.log(`Showing ${posts.length} posts:\n`);
    for (const post of posts) {
        console.log("Title:", post.title);
        console.log("Link:", post.url);
        console.log("Published at:", post.publishedAt);
        console.log("");
    }
    
}


export async function handlerAgg(_: string, ...args: string[]) {
    if (args.length !== 1) {
        throw new Error('usage: agg <time-between-fetches>');
    }
    const durationStr = args[0];
    const durationMs = parseDuration(durationStr);
    scrapeFeeds().catch((err) => {
        console.error("Error scraping feeds:", err);
    });
    const interval = setInterval(async () => {
        scrapeFeeds().catch((err) => {
            console.error("Error scraping feeds:", err);
        });
    },durationMs)
    
    await new Promise<void>((resolve) => {
        process.on('SIGINT', () => {
            console.log("Shutting down...");
            clearInterval(interval);
            resolve();
        })
    });
}

function printFeed(feed: Feed, user?: User) {
    console.log("Name:", feed.name);
    console.log("URL:", feed.url);
    if (user && user.name) {
         console.log("Added By:", user.name);}
    console.log("Created at:", feed.createdAt);
    console.log("")
}

export async function handleAddFeed(_: string, user: User, ...args: string[]) {
    if (args.length !== 2) {
        throw new Error('usage: addfeed <name> <url>');
    }
    const name = args[0];
    const url = args[1];

    const feed = await createFeed(user.id, name, url);
    await createFeedFollow(user.id, feed.id);
    printFeed(feed, user);


}

export async function handleFeeds() {
    const feeds = await getAllFeeds();
    if (feeds.length == 0) {
        console.log("No feeds found")
    }
    for (const feed of feeds) {
        printFeed(feed, feed.user)
    }
}
