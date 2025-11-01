/**
 * Clerk User types and interfaces
 */

export interface ClerkUser {
    id: string;
    firstName?: string;
    lastName?: string;
    emailAddresses: EmailAddress[];
    primaryEmailAddressId?: string;
    imageUrl?: string;
    hasImage: boolean;
    publicMetadata?: Record<string, any>;
    privateMetadata?: Record<string, any>;
    unsafeMetadata?: Record<string, any>;
    createdAt: number;
    updatedAt: number;
    lastSignInAt?: number;
}

export interface EmailAddress {
    id: string;
    emailAddress: string;
    verification?: {
        status: string;
        strategy: string;
    };
}

export interface ClerkSession {
    id: string;
    userId: string;
    status: string;
    lastActiveAt: number;
    expireAt: number;
    abandonAt: number;
    createdAt: number;
    updatedAt: number;
}

export interface ClerkWebhookEvent {
    type: string;
    data: any;
    object: string;
}

export interface AuthenticatedRequest {
    auth: {
        userId: string;
        sessionId: string;
        orgId?: string;
        orgRole?: string;
    };
    user?: ClerkUser;
}
