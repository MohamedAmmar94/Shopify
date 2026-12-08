import { z } from "zod";

export const msg = (label) => ({
  error: (issue) =>
    issue.input === undefined
      ? `${label} is required`
      : `${label} must be a string`,
});

export const uuidParams = z.object({ uuid: z.uuidv7() });
