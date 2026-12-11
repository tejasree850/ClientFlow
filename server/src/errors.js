export class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
export const notFound = (msg = 'Customer not found') => new AppError(404, msg);
export const badRequest = (msg, details) => new AppError(400, msg, details);
