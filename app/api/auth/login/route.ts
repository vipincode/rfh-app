import { connectDB } from "@/config/db";
import { userService } from "@/services/user.service";
import { catchApi } from "@/utils/catch-api";
import { success } from "@/utils/api-response";
import { loginSchema } from "@/validations/auth.validation";

export const POST = catchApi(async (req) => {
  await connectDB();

  const body: unknown = await req.json();
  const data = loginSchema.parse(body);

  return success(await userService.login(data.email, data.password));
});
