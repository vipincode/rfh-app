import bcrypt from "bcryptjs";

export const hash = (password: string) => bcrypt.hash(password, 10);

export const compare = (raw: string, hashed: string) => bcrypt.compare(raw, hashed);
