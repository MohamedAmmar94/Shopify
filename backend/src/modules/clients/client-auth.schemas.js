import { z } from "zod";

const msg = (label) => ({
  error: (issue) =>
    issue.input === undefined
      ? `${label} is required`
      : `${label} must be a string`,
});
const name = (label) =>
  z
    .string(msg(label))
    .trim()
    .min(1, `${label} is required`)
    .max(50, `${label} is too long`);
const email = z
  .string(msg("email"))
  .trim()
  .toLowerCase()
  .pipe(z.email("email must be a valid email"));

export const registerSchema = {
  body: z.object({
    firstName: name("firstName"),
    lastName: name("lastName"),
    email,
    password: z
      .string(msg("password"))
      .min(8, "password must be at least 8 characters")
      .refine((v) => Buffer.byteLength(v) <= 72, "password is too long"),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9]{8,15}$/, "phone is invalid")
      .optional(),
  }),
};

export const loginSchema = {
  body: z.object({
    email,
    password: z.string(msg("password")).min(1, "password is required"),
  }),
};
