import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface StandardResponse<T> {
  success: boolean;
  message: string;
  statusCode: number;
  data: T;
}

// Service transaksi mengembalikan { message, data }; bentuk ini dibuka
// agar respons tidak bersarang (data.data).
function isMessageEnvelope(value: unknown): value is { message: string; data: unknown } {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    typeof (value as { message?: unknown }).message === 'string' &&
    'data' in value
  );
}

@Injectable()
export class TransformResponseInterceptor<T> implements NestInterceptor<T, StandardResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<StandardResponse<T>> {
    const httpContext = context.switchToHttp();
    const response = httpContext.getResponse();
    const statusCode: number = response.statusCode;

    return next.handle().pipe(
      map((result: T) => {
        const envelope = isMessageEnvelope(result);

        return {
          success: statusCode >= 200 && statusCode < 300,
          message: envelope ? result.message : 'Data berhasil diambil',
          statusCode,
          data: (envelope ? result.data : result) as T,
        };
      }),
    );
  }
}