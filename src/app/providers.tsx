'use client';

/**
 * =============================================================================
 * PROVIDERS - Wrap app với các Context Providers
 * =============================================================================
 *
 * File này cần thiết vì:
 * - Next.js App Router mặc định là Server Components
 * - Context Providers cần 'use client'
 * - Tách riêng để giữ layout.tsx có thể là Server Component
 */

import { AbilityProvider } from '@/casl';
import { ReactNode } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  return <AbilityProvider>{children}</AbilityProvider>;
}
