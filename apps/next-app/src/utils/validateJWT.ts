// Utils
import jwt from "jsonwebtoken";

export const validateJWT = (
  user_id?: string,
  jwt_token?: string,
): {
  success: boolean;
  error?: string;
} => {
  if (user_id) {
    if (!jwt_token) {
      return { success: false, error: "Unauthorized: no jwt passed" };
    }
    const decoded = jwt.verify(jwt_token, process.env.JWT_SECRET_KEY!) as {
      user: { id: string };
    };

    if (decoded.user.id !== user_id) {
      return { success: false, error: "Unauthorized: listener ID mismatch" };
    }
  }
  return { success: true };
};
