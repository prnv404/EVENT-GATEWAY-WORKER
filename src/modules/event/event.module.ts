import { Module } from '@nestjs/common';
import { EventService } from './event.service';
import { EventsRepo } from 'src/repos/events';

@Module({
    providers: [EventService, EventsRepo],
    exports: [EventService],
})
export class EventModule {}
