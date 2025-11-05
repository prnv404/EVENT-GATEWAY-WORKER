import { Injectable } from '@nestjs/common';
import { Connection, Destination } from '../types';
import { EventsRepo } from 'src/repos/events';
import { NewEvents } from 'src/database/schema';
import { setInterval } from 'timers/promises';

@Injectable()
export class EventService {
    constructor(private readonly events_repo: EventsRepo) {}

    async consumeEvent(data: {
        request_id:number,
        connections: Connection[],
        payload?: any
    }) {

        if (!data.connections || data.connections.length === 0) {
            console.warn('⚠️ No connections in message');
            return;
        }

        const request = this.extractRequest(data.payload)

        let events : NewEvents[] = []

        for (const connection of data.connections) {
            // TODO: Implement event creation
            events.push({
                connection_id: connection.id,
                destination_id: connection.destination_id,
                request_id: data.request_id,
                source_id: connection.source_id,
                method: request.method,
                headers: request.headers,
                query: request.query,
                body: request.body,
                rawBody: request.rawBody,
                ip: request.ip,
                userAgent: request.userAgent,
                contentType: request.contentType,
                contentLength: request.contentLength,
                path:""
            })
        }

        await Promise.all(events.map(event => this.events_repo.create(event)))

        await this.sendRequest(data.connections.map(connection => connection.destination), request)
        console.log(`✅ Processed ${data.connections.length} connections successfully`);
    }


     extractRequest(req: any) {
        const method = req.method;
            const query = req.query && Object.keys(req.query).length > 0 ? req.query : undefined;
            const headers = req.headers;
            const body = req.body || undefined;
            const rawBody = req.body ? JSON.stringify(req.body) : undefined;
            const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || undefined;
            const userAgent = req.headers['user-agent'] || undefined;
            const contentType = req.headers['content-type'] || undefined;
        const contentLength = req.headers['content-length'] ? parseInt(req.headers['content-length'], 10) : undefined;
        return {
            method,
            query,
            headers,
            body,
            rawBody,
            ip,
            userAgent,
            contentType,
            contentLength
        }

     }
    

    async sendRequest(destination: Destination[], request: any) {
    const delay = (ms) => new Promise((res) => setTimeout(res, ms));
        
        console.log("🚀 Sending request to destination:", destination)
        for (const dest of destination) {

            try {

                await delay(2000)

                await fetch(dest.url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'User-Agent': request.userAgent,
                        'X-Forwarded-For': request.ip,
                    },
                    body: JSON.stringify({
                        "hello":"haik"
                    }),
                })
               
            } catch (error) {
                console.error(`❌ Error sending request to destination ${dest.url}:`, error);
            }
            
        }
    }

}
