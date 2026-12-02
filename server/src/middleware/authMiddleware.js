// Middleware untuk endpoint bertanda 🔒 di README.
// Mengecek header "Authorization: Bearer <token>", lalu menyimpan data pengguna di req.user.
//
// Pemakaian di route:
//   router.get("/", requireAuth, getProfile);
// Di controller, ambil id pengguna dengan: req.user.id

import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { AppError } from "../utils/response.js";

export function requireAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new AppError(401, "UNAUTHORIZED", "Silakan login terlebih dahulu.");
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwt.secret);
  } catch {
    throw new AppError(401, "TOKEN_INVALID", "Sesi login sudah berakhir. Silakan login ulang.");
  }

  req.user = { id: Number(payload.sub), email: payload.email, name: payload.name };
  next();
}

export function signToken(user) {
  return jwt.sign({ sub: String(user.id), email: user.email, name: user.name }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}
