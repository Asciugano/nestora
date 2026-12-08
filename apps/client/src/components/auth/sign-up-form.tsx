"use client";

import { authClient } from "@/lib/auth-client";
import { zodResolver } from "@hookform/resolvers/zod";
import { providers, RegisterInput, registerSchema } from "@repo/types";
import { AuthCard } from "@repo/ui/components/auth/auth-card";
import { AuthSubmitButton } from "@repo/ui/components/auth/auth-submit-button";
import { OAuthButtons } from "@repo/ui/components/auth/oauth-button";
import { PasswordInput } from "@repo/ui/components/auth/password-input";
import { PasswordStrength } from "@repo/ui/components/auth/password-strength";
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
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

type OAuthProvider = (typeof providers)[number]["id"];

export function SignUpForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(
    null,
  );

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const password = useWatch({
    control: form.control,
    name: "password",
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

  async function onSubmit(data: RegisterInput) {
    const { error } = await authClient.signUp.email({
      name: data.name,
      email: data.email,
      password: data.password,
      callbackURL: "/dashboard",
    });

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Welcome");
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <AuthCard title="Sign up" description="crea il tuo account">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <TextField
              control={form.control}
              name="name"
              placeholder="Jhon Doe"
              autoComplete="name"
              label="Nome"
            />

            <TextField
              control={form.control}
              name="email"
              type="email"
              autoComplete="email"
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
                  </div>
                  <PasswordInput {...field} autoComplete="new-password" />

                  {fieldState.error && (
                    <p className="text-destructive text-sm">
                      {fieldState.error.message}
                    </p>
                  )}
                </Field>
              )}
            />

            <PasswordStrength password={password} />

            <Controller
              control={form.control}
              name="confirmPassword"
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel>Conferma la Password</FieldLabel>

                  <PasswordInput {...field} autoComplete="new-password" />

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
                label="Sign up"
                loadingLabel="registrando..."
                loading={form.formState.isSubmitting}
              />
            </Field>
            <FieldSeparator>O continua con</FieldSeparator>
            <Field>
              <OAuthButtons
                loadingProvider={loadingProvider}
                disabled={loadingProvider === null}
                onSignIn={onOAuthSignIn}
              />
              <FieldDescription className="text-center">
                Hai gia&apos; un account <a href="/auth/sign-in">Sign in</a>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </AuthCard>
    </div>
  );
}
