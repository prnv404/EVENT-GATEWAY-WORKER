import { pgTable, serial, varchar, timestamp, boolean, integer, index, jsonb, text } from 'drizzle-orm/pg-core';
import { InferSelectModel, InferInsertModel } from 'drizzle-orm';

export const events = pgTable('events', {
    id: serial('id').primaryKey(),
    connection_id: integer('connection_id').notNull(),
    destination_id: integer('destination_id').notNull(),
    request_id: integer('request_id').notNull(),
    source_id: integer('source_id').notNull(),
    method: varchar('method', { length: 10 }).notNull(), // GET, POST, PUT, etc.
    path: varchar('path').notNull(), // URL path after the session ID
    query: jsonb('query'), // Query parameters
    headers: jsonb('headers').notNull(), // Request headers
    body: jsonb('body'), // Request body (parsed if JSON, raw otherwise)
    rawBody: text('raw_body'), // Raw body as string
    ip: varchar('ip', { length: 45 }), // Client IP address
    userAgent: text('user_agent'), // User agent string
    contentType: varchar('content_type', { length: 255 }), // Content-Type header
    contentLength: integer('content_length'), // Content length
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
},
    (table) => [
        index('events_connection_id_idx').on(table.connection_id),
        index('events_destination_id_idx').on(table.destination_id),
        index('events_request_id_idx').on(table.request_id),
        index('events_source_id_idx').on(table.source_id),
    ]
);

export type Events = InferSelectModel<typeof events>;
export type NewEvents = InferInsertModel<typeof events>;
