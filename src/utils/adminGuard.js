import { getUserRole } from "./jwt";

export const isAdmin = () => {
  return getUserRole() === "ROLE_ADMIN";
};
