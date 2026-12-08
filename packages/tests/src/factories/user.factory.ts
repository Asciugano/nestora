import { User } from "@repo/types";
import { createFactory } from "./factory";

export const createUser = createFactory<User>({
  id: "test-user-id",
  name: "Test test",
  email: "test@test.com",
  role: "USER",
  emailVerified: true,
  image: null,
  imageKey: null,
  createdAt: new Date(),
  updatedAt: new Date(),
});
