// ./src/core/utils/validation.ts

import type { z as Zod } from "zod";
import { z } from "zod";

/**
 * validate - centralize schema validation with a consistent error shape.
 * Runs safeParseAsync and throws a structured failure on invalid data.
 * Mirrors the engine's `framework/http/validation.ts`.
 *
 * Consumers import from the facade:
 *   import { validate } from "@/core/facade.ts";
 *   const data = await validate.run(CreateUserSchema, body);
 *   const schema = validate.z.object({ name: validate.z.string() });
 */
export const validate = {
  /** zod - build schemas. */
  z,

  /**
   * Validate `data` against a zod schema; throws a structured 422-style
   * failure when invalid, otherwise returns the parsed data.
   */
  async run<T>(schema: Zod.ZodType<T>, data: unknown): Promise<T> {
    const result = await schema.safeParseAsync(data);

    if (!result.success) {
      const flat = result.error.flatten();
      const fieldMessages = Object.entries(flat.fieldErrors).flatMap(([field, msgs]) =>
        (Array.isArray(msgs) ? msgs : []).map((m) => `${field}: ${String(m)}`)
      );
      const formMessages = Array.isArray(flat.formErrors) ? flat.formErrors.map(String) : [];
      const details = [...fieldMessages, ...formMessages].filter(Boolean);
      const message = details.length > 0 ? `Validation failed: ${details.join("; ")}` : "Validation failed";

      const err: any = new Error(message);
      err.status = 422;
      err.errors = flat;
      throw err;
    }

    return result.data;
  }
};
