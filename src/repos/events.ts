import { Inject, Injectable, Logger } from '@nestjs/common';
import { eq, and, desc, ilike, count, isNull, gte, lte, between, SQL } from 'drizzle-orm';
import * as drizzleModule from '../database/drizzle.module';
import { events, Events, NewEvents } from '../database/schema';

@Injectable()
export class EventsRepo {
    private readonly logger = new Logger(EventsRepo.name);

    constructor(@Inject(drizzleModule.DRIZZLE) private readonly db: drizzleModule.DrizzleDB) {}

    // ==================== events TABLE METHODS ====================

    /**
     * Find event by ID
     */
    async findById(id: number): Promise<Events | null> {
        const result = await this.db.select().from(events).where(eq(events.id, id)).limit(1);
        return result[0] || null;
    }

    /**
     * Find events by source ID
     */
    async findBySourceId(sourceId: number): Promise<Events[]> {
        return await this.db.select().from(events).where(eq(events.source_id, sourceId)).orderBy(desc(events.createdAt));
    }

    /**
     * Find events by method
     */
    async findByMethod(method: string): Promise<Events[]> {
        return await this.db.select().from(events).where(eq(events.method, method)).orderBy(desc(events.createdAt));
    }

    /**
     * Find events by date range
     */
    async findByDateRange(startDate: Date, endDate: Date): Promise<Events[]> {
        return await this.db
            .select()
            .from(events)
            .where(between(events.createdAt, startDate, endDate))
            .orderBy(desc(events.createdAt));
    }

    /**
     * Find events with multiple filters
     */
    async findWithFilters(filters: {
        userId?: number;
        appId?: number;
        sourceId?: number;
        method?: string;
        status?: number;
        startDate?: Date;
        endDate?: Date;
    }): Promise<Events[]> {
        const conditions: SQL[] = [];

        if (filters.sourceId) conditions.push(eq(events.source_id, filters.sourceId));
        if (filters.method) conditions.push(eq(events.method, filters.method));
        if (filters.startDate) conditions.push(gte(events.createdAt, filters.startDate));
        if (filters.endDate) conditions.push(lte(events.createdAt, filters.endDate));

        if (conditions.length === 0) {
            return await this.db.select().from(events).orderBy(desc(events.createdAt));
        }

        return await this.db
            .select()
            .from(events)
            .where(conditions.length > 1 ? and(...conditions) : conditions[0])
            .orderBy(desc(events.createdAt));
    }

    /**
     * Get all events with optional pagination
     */
    async findAll(options?: { limit?: number; offset?: number }): Promise<Events[]> {
        const query = this.db.select().from(events).orderBy(desc(events.createdAt));

        if (options?.limit && options?.offset) {
            return await query.limit(options.limit).offset(options.offset);
        } else if (options?.limit) {
            return await query.limit(options.limit);
        } else if (options?.offset) {
            return await query.offset(options.offset);
        }

        return await query;
    }

    /**
     * Create a new request
     */
    async create(data: NewEvents): Promise<Events> {
        const result = await this.db.insert(events).values(data).returning();
        this.logger.log(`Request created: ${result[0].id}`);
        return result[0];
    }

    /**
     * Update request by ID
     */
    async update(id: number, data: Partial<NewEvents>): Promise<Events | null> {
        const result = await this.db.update(events).set(data).where(eq(events.id, id)).returning();

        if (result.length === 0) {
            this.logger.warn(`Request with id ${id} not found for update`);
            return null;
        }

        this.logger.log(`Request updated: ${id}`);
        return result[0];
    }

    /**
     * Delete request by ID
     */
    async delete(id: number): Promise<boolean> {
        const result = await this.db.delete(events).where(eq(events.id, id)).returning();

        if (result.length === 0) {
            this.logger.warn(`Request with id ${id} not found for deletion`);
            return false;
        }

        this.logger.log(`Request deleted: ${id}`);
        return true;
    }

    /**
     * Count events
     */
    async count(filters?: { sourceId?: number }): Promise<number> {
        const conditions: SQL[] = [];

        if (filters?.sourceId) conditions.push(eq(events.source_id, filters.sourceId));

        if (conditions.length === 0) {
            const result = await this.db.select({ count: count() }).from(events);
            return result[0]?.count || 0;
        }

        const result = await this.db
            .select({ count: count() })
            .from(events)
            .where(conditions.length > 1 ? and(...conditions) : conditions[0]);
        return result[0]?.count || 0;
    }

    /**
     * Check if request exists
     */
    async exists(id: number): Promise<boolean> {
        const result = await this.findById(id);
        return result !== null;
    }

    /**
     * Delete events by source ID
     */
    async deleteBySourceId(sourceId: number): Promise<number> {
        const result = await this.db.delete(events).where(eq(events.source_id, sourceId)).returning();
        this.logger.log(`Deleted ${result.length} events for source ${sourceId}`);
        return result.length;
    }
}
