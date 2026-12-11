"use client";

import { useQuery } from "@tanstack/react-query";

import type { PremiumStatus, UserSubscription } from "@/shared/types/premium.types";

import { useSession } from "@/features/auth/lib/auth-client";


export function usePremiumStatus() {
  return {
    data: { isPremium: true } as PremiumStatus,
    isLoading: false,
    isPending: false,
    error: null,
  };
}

export function useSubscription() {
  const { data: session } = useSession();

  return useQuery({
    queryKey: ["subscription", session?.user?.id],
    queryFn: async (): Promise<UserSubscription> => {
      if (!session?.user?.id) {
        return { isActive: false };
      }

      const response = await fetch("/api/premium/subscription");
      if (!response.ok) {
        throw new Error("Failed to fetch subscription");
      }

      return response.json();
    },
    enabled: !!session?.user?.id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

// Simple boolean check - all features are free in GymRat
export function useIsPremium(): boolean {
  return true;
}
