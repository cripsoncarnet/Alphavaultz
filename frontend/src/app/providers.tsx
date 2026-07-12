"use client";

import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { wagmiConfig } from "@/lib/wagmi";
import { ChainGuard } from "@/components/ChainGuard";
import { EncryptionGate } from "@/components/EncryptionGate";
import { useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <EncryptionGate>
          <ChainGuard>{children}</ChainGuard>
        </EncryptionGate>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
