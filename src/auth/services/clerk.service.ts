import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { TypedConfigService } from 'src/config/config.service';
import { verifyWebhook } from '@clerk/express/webhooks';
import { Request } from 'express';
import { verifyToken } from '@clerk/backend';
@Injectable()
export class ClerkService {
    private readonly logger = new Logger(ClerkService.name);
    private readonly secretKey: string;
    private readonly webhookSigningSecret: string;

    constructor(private readonly configService: TypedConfigService) {
        this.secretKey = this.configService.get('CLERK_SECRET_KEY') || '';
        this.webhookSigningSecret = this.configService.get('CLERK_WEBHOOK_SIGNING_SECRET') || '';

        if (!this.secretKey) {
            this.logger.warn('Clerk secret key is not configured');
        }
    }

    /**
     * Verify JWT token from Clerk
     */
    async verifyToken(token: string): Promise<any> {
        try {
            // Note: In production, you should use @clerk/backend SDK
            // This is a simplified version
            const decoded = verifyToken(token, {
                secretKey: this.secretKey,
            });
            return decoded;
        } catch (error) {
            this.logger.error('Token verification failed:', error);
            throw new UnauthorizedException('Invalid token');
        }
    }

    /**
     * Verify webhook signature
     */
    async verifyWebhookSignature(request: Request): Promise<boolean> {
        try {
            await verifyWebhook(request);
            return true;
        } catch (error) {
            return false;
        }
    }
    /**
     * Decode token (simplified - use @clerk/backend in production)
     */
    private decodeToken(token: string): any {
        try {
            const decoded = this.verifyToken(token);
            return decoded;
        } catch (error) {
            throw new UnauthorizedException('Invalid token format');
        }
    }
}
