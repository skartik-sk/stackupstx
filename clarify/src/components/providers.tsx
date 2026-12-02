'use client';

import { ReactNode, useEffect } from 'react';
import { useAppStore } from '@/hooks/useAppStore';
import { AIProvider } from '@/types';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const { setAvailableProviders } = useAppStore();

  useEffect(() => {
    // Check which AI providers are configured
    const checkProviders = async () => {
      const providers: AIProvider[] = [];

      // Check Gemini
      providers.push({
        id: 'gemini',
        name: 'Google Gemini',
        available: !!process.env.NEXT_PUBLIC_GEMINI_API_KEY || typeof window !== 'undefined',
        configured: !!process.env.NEXT_PUBLIC_GEMINI_API_KEY
      });

      // Check OpenAI
      providers.push({
        id: 'openai',
        name: 'OpenAI GPT',
        available: !!process.env.NEXT_PUBLIC_OPENAI_API_KEY || typeof window !== 'undefined',
        configured: !!process.env.NEXT_PUBLIC_OPENAI_API_KEY
      });

      // Check Claude
      providers.push({
        id: 'claude',
        name: 'Anthropic Claude',
        available: !!process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY || typeof window !== 'undefined',
        configured: !!process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY
      });

      setAvailableProviders(providers);
    };

    checkProviders();
  }, [setAvailableProviders]);

  return <>{children}</>;
}
