import { pgTable, serial, varchar, timestamp, boolean, integer, index, json } from 'drizzle-orm/pg-core';
import { InferSelectModel, InferInsertModel } from 'drizzle-orm';

export const event = pgTable('event', {
    id: serial('id').primaryKey(),
    request_id: varchar('request_id', { length: 255 }).notNull(),
    destination: varchar('destination', { length: 255 }).notNull(),
    event_type: varchar('event_type', { length: 255 }).notNull(),
    payload: json('payload').notNull(),
    status: varchar('status', { length: 255 }).notNull(),
    attempt: integer('attempt').notNull(),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// Type exports
export type Event = InferSelectModel<typeof event>;
export type NewEvent = InferInsertModel<typeof event>;
