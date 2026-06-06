import { AppError } from "@/exceptions/app-error";

import { userRepo } from "@/repositories/user.repository";

import { compare, hash } from "@/utils/password";

import { sign } from "@/utils/jwt";

import type { RegisterInput } from "@/validations/auth.validation";

export const userService = {
  async register(data: RegisterInput) {
    const existing = await userRepo.findByEmail(data.email);

    if (existing) {
      throw new AppError("User already exists", 409);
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
      throw new AppError("Invalid credentials", 401);
    }

    const valid = await compare(password, user.password);

    if (!valid) {
      throw new AppError("Invalid credentials", 401);
    }

    return {
      user,

      token: sign(user.id),
    };
  },
};
