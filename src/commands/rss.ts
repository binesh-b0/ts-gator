import { XMLParser } from "fast-xml-parser";
import { get } from "http";
import { readConfig } from "src/config";
import { createFeed, getAllFeeds } from "src/lib/queries/feeds";
import { getUserByName } from "src/lib/queries/users";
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


export async function handlerAgg(_: string) {
  const feedURL = "https://www.wagslane.dev/index.xml";

  const feedData = await fetchFeed(feedURL);
  const feedDataStr = JSON.stringify(feedData, null, 2);
  console.log(feedDataStr);
}

function printFeed(feed:Feed,user:User) {
    console.log("Name:",feed.name);    
    console.log("URL:",feed.url);    
    console.log("Added By:",user.name);
    console.log("Created at:",feed.createdAt);    
    console.log("")
}

export async function handleAddFeed(_: string, ...args: string[]) {
    if(args.length!==2){
        throw new Error('usage: addfeed <name> <url>');
    }
    const name = args[0];
    const url = args[1];

    const currentUserName = readConfig().currentUserName;
    const user = await getUserByName(currentUserName);
    if(!user){
        throw new Error("Current user not found");
    }
    const feed = await createFeed(user.id,name,url);
    printFeed(feed,user);


}

export async function handleFeeds() {
    const feeds = await getAllFeeds();
    if(feeds.length==0){
        console.log("No feeds found")
    }
    for( const feed of feeds){
        printFeed(feed,feed.user)
    }
}