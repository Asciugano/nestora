"use client";

import { authClient } from "@/lib/auth-client";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginInput, loginSchema, providers } from "@repo/types";
import { AuthCard } from "@repo/ui/components/auth/auth-card";
import { AuthSubmitButton } from "@repo/ui/components/auth/auth-submit-button";
import { OAuthButtons } from "@repo/ui/components/auth/oauth-button";
import { PasswordInput } from "@repo/ui/components/auth/password-input";
import { TextField } from "@repo/ui/components/forms/text-field";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@repo/ui/components/ui/field";
import { cn } from "@repo/ui/lib/utils";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

type OAuthProvider = (typeof providers)[number]["id"];

export function SignInForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(
    null,
  );
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onOAuthSignIn(provider: OAuthProvider) {
    setLoadingProvider(provider);
    try {
      const { error } = await authClient.signIn.social({
        provider,
        callbackURL: "/dashboard",
      });

      if (error) toast.error(error.message);
    } catch {
      toast.error("Error during the sign in with the selected provider");
    } finally {
      setLoadingProvider(null);
    }
  }

  async function onSubmit(data: LoginInput) {
    const { error } = await authClient.signIn.email({
      email: data.email,
      password: data.password,
      callbackURL: "/dashboard",
    });

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Welcome back");
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <AuthCard title="Sign In" description="Entra nel tuo account">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <TextField
              control={form.control}
              name="email"
              autoComplete="email"
              type="email"
              placeholder="jhondoe@mail.com"
              label="Email"
            />

            <Controller
              control={form.control}
              name="password"
              render={({ field, fieldState }) => (
                <Field>
                  <div className="flex items-center">
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <a
                      href="#"
                      className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                    >
                      Forgot your password?
                    </a>
                  </div>
                  <PasswordInput {...field} autoComplete="current-password" />

                  {fieldState.error && (
                    <p className="text-destructive text-sm">
                      {fieldState.error.message}
                    </p>
                  )}
                </Field>
              )}
            />

            <Field className="mt-8">
              <AuthSubmitButton
                label="Sign in"
                loadingLabel="loggando..."
                loading={form.formState.isSubmitting}
              />
            </Field>
            <FieldSeparator>Or continue with</FieldSeparator>
            <Field>
              <OAuthButtons
                loadingProvider={loadingProvider}
                onSignIn={onOAuthSignIn}
              />
              <FieldDescription className="text-center">
                Non hai un account <a href="/auth/sign-up">Sign up</a>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </AuthCard>
    </div>
  );
}
