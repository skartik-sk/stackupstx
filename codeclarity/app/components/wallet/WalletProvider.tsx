'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { AppConfig, UserSession, showConnect, UserData } from '@stacks/connect';
import { StacksNetwork } from '@stacks/network';

interface WalletContextType {
  isConnected: boolean;
  userData: UserData | null;
  userAddress: string | null;
  network: 'testnet' | 'mainnet';
  connect: () => void;
  disconnect: () => void;
  switchNetwork: (network: 'testnet' | 'mainnet') => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const appConfig = new AppConfig(['store_write', 'publish_data']);
const userSession = new UserSession({ appConfig });

export function WalletProvider({ children }: { children: ReactNode }) {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [network, setNetwork] = useState<'testnet' | 'mainnet'>('testnet');

  const connect = useCallback(() => {
    showConnect({
      appDetails: {
        name: 'CodeClarity',
        icon: '/logo.png',
      },
      redirectTo: '/',
      onFinish: () => {
        const userData = userSession.loadUserData();
        setUserData(userData);
      },
      userSession,
    });
  }, []);

  const disconnect = useCallback(() => {
    userSession.signUserOut();
    setUserData(null);
  }, []);

  const switchNetwork = useCallback((newNetwork: 'testnet' | 'mainnet') => {
    setNetwork(newNetwork);
  }, []);

  const userAddress = userData?.profile?.stxAddress?.[network] || null;

  return (
    <WalletContext.Provider
      value={{
        isConnected: !!userData,
        userData,
        userAddress,
        network,
        connect,
        disconnect,
        switchNetwork,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
