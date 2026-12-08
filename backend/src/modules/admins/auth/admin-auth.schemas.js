import { z } from "zod";
import { msg } from "../../../common/utils/zod.js";

export const adminLoginSchema = {
  body: z.object({
    email: z
      .string(msg("email"))
      .trim()
      .toLowerCase()
      .pipe(z.email("email must be a valid email")),
    password: z.string(msg("password")).min(1, "password is required"),
  }),
};
