import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_AUTH_URL!,

  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: ["USER", "ADMIN"],
          required: false,
          defaultValue: "USER",
          input: false,
        },
      },
    }),
    jwtClient(),
  ],
});
