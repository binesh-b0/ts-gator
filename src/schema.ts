import { Many, relations } from "drizzle-orm";
import { PgTable, timestamp, uuid, text, pgTable, unique } from "drizzle-orm/pg-core";

export type Feed = typeof feeds.$inferSelect;
export type User = typeof users.$inferSelect;


export const users = pgTable("users", {
    id:uuid("id").primaryKey().defaultRandom().notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
        .notNull()
        .defaultNow()
        .$onUpdateFn(() => new Date()),
    name: text('name').notNull().unique()
});

export const feeds = pgTable("feeds", {
    id:uuid("id").primaryKey().defaultRandom().notNull(),
    name: text("name").notNull(),
    url:text("url").unique().notNull(),
    user_id:uuid("user_id").references(() =>users.id,{onDelete:"cascade"}).notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
        .notNull()
        .defaultNow()
        .$onUpdateFn(() => new Date()),
})

export const feed_follows = pgTable("feed_follows",{
    id:uuid("id").primaryKey().defaultRandom().notNull(),
    created_at:timestamp("created_at").notNull().defaultNow(),
    updated_at:timestamp('updated_at').notNull()
        .defaultNow()
        .$onUpdateFn(()=> new Date()),
    user_id:uuid('user_id').notNull().references(() => users.id,{onDelete:'cascade'}),
    feed_id:uuid('feed_id').notNull().references(() => feeds.id,{onDelete:'cascade'})
}, (table) => ({
    uniqueConstraint: unique('feed_follows_uk').on(table.user_id, table.feed_id)
})
)

export const userRelations = relations(users, ({ many }) => ({
    feeds: many(feeds)
}));

export const feedRelations = relations(feeds, ({ one }) => ({
    user: one(users, {
        fields: [feeds.user_id],
        references: [users.id]
    })
}));

export const feedFollowRelations = relations(feed_follows, ({ one }) => ({
    user: one(users, {
        fields: [feed_follows.user_id],
        references: [users.id]
    }),
    feed: one(feeds, {
        fields: [feed_follows.feed_id],
        references: [feeds.id]
    }),
}));