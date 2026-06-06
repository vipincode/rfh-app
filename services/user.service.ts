import { HTTP } from "@/constants/http-status";
import { AppError } from "@/exceptions/app-error";
import { userRepo } from "@/repositories/user.repository";
import { sign } from "@/utils/jwt";
import { compare, hash } from "@/utils/password";
import type { RegisterInput } from "@/validations/auth.validation";

export const userService = {
  async register(data: RegisterInput) {
    const existing = await userRepo.findByEmail(data.email);

    if (existing) {
      throw new AppError("User already exists", HTTP.CONFLICT);
    }

    const user = await userRepo.create({
      ...data,

      password: await hash(data.password),
    });

    return {
      user,
      token: sign(user.id),
    };
  },

  async login(email: string, password: string) {
    const user = await userRepo.findByEmail(email);

    if (!user) {
      throw new AppError("Invalid credentials", HTTP.UNAUTHORIZED);
    }

    const valid = await compare(password, user.password);

    if (!valid) {
      throw new AppError("Invalid credentials", HTTP.UNAUTHORIZED);
    }

    return {
      user,

      token: sign(user.id),
    };
  },
};
