"use client";

import { providers } from "@repo/types";

import { SocialProviderButton } from "./social-provider-button";
import { Button } from "../ui/button";

interface OAuthButtonProps extends React.ComponentProps<typeof Button> {
  onSignIn: (provider: OAuthProvider) => void | Promise<void>;
  loadingProvider?: string | null;
}

type OAuthProvider = (typeof providers)[number]["id"];

export function OAuthButtons({ onSignIn, loadingProvider }: OAuthButtonProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {providers.map((provider) => (
        <SocialProviderButton
          className="min-w-[180px] flex-1"
          key={provider.id}
          icon={provider.icon}
          name={provider.name}
          loading={loadingProvider === provider.id}
          onClick={() => onSignIn(provider.id)}
        />
      ))}
    </div>
  );
}
