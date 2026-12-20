// الاستخدام: npm run admin:create -- admin@example.com 'كلمة-سر-قوية' "الاسم" "اللقب"
//admin@admin.com 123123
import { z } from "zod";
import { sequelize } from "../config/database.js";
import { hashPassword } from "../common/auth/password.js";
import { Admin } from "../modules/admins/admin.model.js";

const [email, password, firstName = "Admin", lastName = "User"] =
  process.argv.slice(2);

const input = z
  .object({
    email: z.email(),
    password: z
      .string()
      .min(6, "password must be at least 6 characters")
      .refine((v) => Buffer.byteLength(v) <= 72, "password is too long"),
  })
  .safeParse({ email: email?.toLowerCase(), password });

try {
  if (!input.success) throw new Error(z.prettifyError(input.error));
  if (await Admin.count({ where: { email: input.data.email } }))
    throw new Error("An admin with this email already exists");

  await Admin.create({
    firstName,
    lastName,
    email: input.data.email,
    password: await hashPassword(input.data.password),
  });
  console.log(`Admin created: ${input.data.email}`);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
