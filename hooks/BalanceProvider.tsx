import React, { createContext, useContext, useCallback } from 'react';
import { useAccount } from 'wagmi';
import { useQueryClient } from '@tanstack/react-query';
import { useBalanceMonitor, useTransactionTracker } from './useBalanceMonitor';

interface BalanceContextType {
  refreshAllBalances: () => void;
  trackTransaction: (hash: `0x${string}`) => void;
  currentBlock?: bigint;
}

const BalanceContext = createContext<BalanceContextType | undefined>(undefined);

/**
 * Provider component that handles automatic balance monitoring and manual refresh capabilities
 * Add this to your application root to enable automatic balance updates across all components
 */
export function BalanceProvider({ children }: { children: React.ReactNode }) {
  const { address } = useAccount();
  const queryClient = useQueryClient();
  
  // Enable lightweight balance monitoring (non-aggressive by default)
  const { refreshBalanceData, currentBlock } = useBalanceMonitor({ 
    enabled: !!address, 
    aggressive: false 
  });
  const { trackTransaction } = useTransactionTracker();

  const refreshAllBalances = useCallback(() => {
    console.log('🔄 Manually refreshing all balance data');
    refreshBalanceData();
  }, [refreshBalanceData]);

  const contextValue: BalanceContextType = {
    refreshAllBalances,
    trackTransaction,
    currentBlock,
  };

  return (
    <BalanceContext.Provider value={contextValue}>
      {children}
    </BalanceContext.Provider>
  );
}

/**
 * Hook to access balance management functions
 * Use this in components that need to trigger manual balance refreshes or track transactions
 */
export function useBalance() {
  const context = useContext(BalanceContext);
  if (context === undefined) {
    throw new Error('useBalance must be used within a BalanceProvider');
  }
  return context;
}

export default BalanceProvider;
