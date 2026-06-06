import jwt from "jsonwebtoken";

export function sign(id: string) {
  return jwt.sign(
    {
      sub: id,
    },

    process.env.JWT_SECRET!,

    {
      expiresIn: "7d",
    },
  );
}
