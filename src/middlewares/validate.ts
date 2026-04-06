import type { Request, Response, NextFunction, RequestHandler } from "express";
import type { AnyZodObject, ZodEffects, ZodTypeAny } from "zod";
import { ZodError } from "zod";
import { AppError } from "../utils/appError";

type Schema = AnyZodObject | ZodEffects<AnyZodObject> | ZodTypeAny;
type Source = "body" | "query" | "params";

function formatZodErrors(error: ZodError): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const path = issue.path.length ? issue.path.join(".") : "_root";
    if (!out[path]) out[path] = [];
    out[path].push(issue.message);
  }
  return out;
}

/**
 * Validates the chosen request slice with Zod and assigns the parsed value back
 * so controllers receive coerced types (e.g. numbers, dates).
 */
export function validate<S extends Schema>(schema: S, source: Source = "body"): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      const raw =
        source === "body" ? req.body : source === "query" ? req.query : req.params;
      const parsed = schema.parse(raw) as unknown;
      if (source === "body") {
        req.body = parsed;
      } else if (source === "query") {
        req.query = parsed as Request["query"];
      } else {
        req.params = parsed as Request["params"];
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(new AppError("Validation failed", 422, formatZodErrors(err)));
        return;
      }
      next(err);
    }
  };
}
