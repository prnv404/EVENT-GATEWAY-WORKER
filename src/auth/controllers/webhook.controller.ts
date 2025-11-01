import { Controller, Post, Body, Headers, Logger, HttpCode, HttpStatus, UnauthorizedException, Request } from '@nestjs/common';
import { ClerkService } from '../services/clerk.service';
import * as clerkUserType from '../types/clerk-user.type';
import { Public } from 'src/common/decorators/public.route.decorator';

/**
 * Webhook controller for Clerk events
 * Handles user lifecycle events from Clerk
 */
@Controller('webhooks/clerk')
export class ClerkWebhookController {
    private readonly logger = new Logger(ClerkWebhookController.name);

    constructor(private readonly clerkService: ClerkService) {}

    /**
     * Handle Clerk webhook events
     */
    @Public()
    @Post()
    @HttpCode(HttpStatus.OK)
    async handleWebhook(@Body() event: clerkUserType.ClerkWebhookEvent, @Request() request: any) {
        this.logger.log(`Received webhook event: ${event.type}`);

        // Verify webhook signature
        const isValid = await this.clerkService.verifyWebhookSignature(request);

        if (!isValid) {
            this.logger.error('Invalid webhook signature');
            throw new UnauthorizedException('Invalid webhook signature');
        }

        try {
            switch (event.type) {
                case 'user.created':
                    await this.handleUserCreated(event.data);
                    break;

                case 'user.updated':
                    await this.handleUserUpdated(event.data);
                    break;

                case 'user.deleted':
                    await this.handleUserDeleted(event.data);
                    break;

                case 'session.created':
                    await this.handleSessionCreated(event.data);
                    break;

                default:
                    this.logger.log(`Unhandled webhook event type: ${event.type}`);
            }

            return { success: true };
        } catch (error) {
            this.logger.error(`Error handling webhook: ${error.message}`, error.stack);
            throw error;
        }
    }

    /**
     * Handle user created event
     */
    private async handleUserCreated(data: any) {
        this.logger.log(`Creating user: ${data.id}`);

        // const primaryEmail = data.email_addresses?.find((email: any) => email.id === data.primary_email_address_id);

        const primaryEmail = data.email_addresses?.find((email: any) => email.id === data.primary_email_address_id);

        if (!primaryEmail) {
            this.logger.error('No primary email found for user');
            return;
        }

        // await this.userRepository.syncFromClerk({
        //   clerkId: data.id,
        //   email: primaryEmail.email_address,
        //   firstName: data.first_name,
        //   lastName: data.last_name,
        //   imageUrl: data.image_url,
        // });

        this.logger.log(`User created successfully: ${data.id}`);
    }

    /**
     * Handle user updated event
     */
    private async handleUserUpdated(data: any) {
        this.logger.log(`Updating user: ${data.id}`);

        const primaryEmail = data.email_addresses?.find((email: any) => email.id === data.primary_email_address_id);

        if (!primaryEmail) {
            this.logger.error('No primary email found for user');
            return;
        }

        // const existingUser = await this.userRepository.findByClerkId(data.id);
        // if (!existingUser) {
        //   this.logger.warn(`User not found in database: ${data.id}`);
        //   return;
        // }

        // await this.userRepository.syncFromClerk({
        //   clerkId: data.id,
        //   email: primaryEmail.email_address,
        //   firstName: data.first_name,
        //   lastName: data.last_name,
        //   imageUrl: data.image_url,
        // });

        this.logger.log(`User updated successfully: ${data.id}`);
    }

    /**
     * Handle user deleted event
     */
    private async handleUserDeleted(data: any) {
        this.logger.log(`Deleting user: ${data.id}`);

        // const user = await this.userRepository.findByClerkId(data.id);

        // if (user) {
        //   await this.userRepository.delete(user.id);
        //   this.logger.log(`User deleted successfully: ${data.id}`);
        // } else {
        //   this.logger.warn(`User not found for deletion: ${data.id}`);
        // }
    }

    /**
     * Handle session created event
     */
    private async handleSessionCreated(data: any) {
        this.logger.log(`Session created for user: ${data.user_id}`);

        // await this.userRepository.updateLastSignIn(data.user_id);
    }
}
