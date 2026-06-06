import { catchApi } from "@/utils/catch-api";

import { registerSchema } from "@/validations/auth.validation";

import { connectDB } from "@/config/db";
import { HTTP } from "@/constants/http-status";
import { userService } from "@/services/user.service";
import { success } from "@/utils/api-response";

export const POST = catchApi(async (req) => {
  await connectDB();

  const body = await req.json();

  const data = registerSchema.parse(body);

  const result = await userService.register(data);

  return success(result, HTTP.CREATED);
});
