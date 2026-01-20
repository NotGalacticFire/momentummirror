import { ZodError } from "zod";

export type ErrorCode =
  | "UNAUTHENTICATED"
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "BAD_REQUEST"
  | "AI_ERROR"
  | "INTERNAL_ERROR";

export type ErrorPayload = { error: { code: ErrorCode | string; message: string } };

export class AppError extends Error {
  code: ErrorCode;
  status: number;

  constructor(code: ErrorCode, message: string, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export function toErrorPayload(error: unknown): ErrorPayload {
  if (error instanceof AppError) {
    return { error: { code: error.code, message: error.message } };
  }
  if (error instanceof ZodError) {
    const message = error.errors[0]?.message ?? "Invalid input";
    return { error: { code: "VALIDATION_ERROR", message } };
  }
  return { error: { code: "INTERNAL_ERROR", message: "Unexpected error" } };
}

export function getErrorStatus(error: unknown): number {
  if (error instanceof AppError) {
    return error.status;
  }
  if (error instanceof ZodError) {
    return 400;
  }
  return 500;
}
