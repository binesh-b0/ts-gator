import { relations } from "drizzle-orm";
import { PgTable, timestamp, uuid, text, pgTable } from "drizzle-orm/pg-core";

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

export const userRelations = relations(users, ({ many }) => ({
    feeds: many(feeds)
}));

export const feedRelations = relations(feeds, ({ one }) => ({
    user: one(users, {
        fields: [feeds.user_id],
        references: [users.id]
    })
}));    