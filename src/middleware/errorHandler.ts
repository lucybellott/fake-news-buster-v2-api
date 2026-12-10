import type { ErrorRequestHandler, RequestHandler } from "express";
import { ApiError } from "../errors/ApiError.js";

export const handleNotFound: RequestHandler = () => {
  throw new ApiError(404, "not_found", "Not found");
};

// Turns every error into JSON, so stack traces never reach the client.
export const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  let apiError: ApiError;

  if (error instanceof ApiError) {
    apiError = error;
  } else if (error.type === "entity.parse.failed") {
    apiError = new ApiError(400, "invalid_json", "Request body is not valid JSON");
  } else if (error.type === "entity.too.large") {
    apiError = new ApiError(413, "payload_too_large", "Request body is too large");
  } else if (error.status >= 400 && error.status < 500) {
    apiError = new ApiError(error.status, "invalid_request", "Invalid request");
  } else {
    console.error(error);
    apiError = new ApiError(500, "internal_error", "Something went wrong on the server");
  }

  res.status(apiError.status).json({ error: apiError.message, code: apiError.code });
};
