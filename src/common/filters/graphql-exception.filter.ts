import { Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { GqlExceptionFilter, GqlArgumentsHost } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

@Catch(HttpException)
export class GraphqlExceptionFilter implements GqlExceptionFilter {
    catch(exception: HttpException, host: ArgumentsHost) {
        const gqlHost = GqlArgumentsHost.create(host);
        const info = gqlHost.getInfo();
        const context = gqlHost.getContext();

        const status = exception.getStatus();
        const response = exception.getResponse();
        const message = typeof response === 'string' ? response : (response as any).message || exception.message;

        return new GraphQLError(message, {
            extensions: {
                code: this.getErrorCode(status),
                statusCode: status,
                timestamp: new Date().toISOString(),
                path: info?.path,
            },
        });
    }

    private getErrorCode(status: number): string {
        const codes: Record<number, string> = {
            400: 'BAD_REQUEST',
            401: 'UNAUTHORIZED',
            403: 'FORBIDDEN',
            404: 'NOT_FOUND',
            409: 'CONFLICT',
            500: 'INTERNAL_SERVER_ERROR',
        };
        return codes[status] || 'UNKNOWN_ERROR';
    }
}
