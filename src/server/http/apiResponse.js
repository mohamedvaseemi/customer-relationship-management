import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { AppError } from './errors';

export function ok(data, meta = undefined, status = 200) {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(meta ? { meta } : {}),
    },
    { status }
  );
}

export function created(data) {
  return ok(data, undefined, 201);
}

export function handleApiError(error) {
  // 1. Zod validation errors
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: error.flatten().fieldErrors,
        },
      },
      { status: 400 }
    );
  }

  // 2. Known application errors
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
      },
      { status: error.statusCode }
    );
  }

  // 3. Prisma known request errors
  if (error?.code === 'P2002') {
    const fields = error?.meta?.target;
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'CONFLICT',
          message: 'A record with this unique value already exists',
          ...(fields ? { details: { fields } } : {}),
        },
      },
      { status: 409 }
    );
  }

  if (error?.code === 'P2025') {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Record not found',
        },
      },
      { status: 404 }
    );
  }

  // 4. Unexpected server errors
  console.error('[API_ERROR]', error);
  return NextResponse.json(
    {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Something went wrong',
      },
    },
    { status: 500 }
  );
}