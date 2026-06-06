import User from "@/models/user.model";

export const userRepo = {
  findByEmail(email: string) {
    return User.findOne({
      email,
    }).select("+password");
  },

  create(data: { name: string; email: string; password: string }) {
    return User.create(data);
  },
};
