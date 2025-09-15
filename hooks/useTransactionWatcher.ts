import { useCallback } from 'react';
import { useAccount, useWaitForTransaction } from 'wagmi';
import { useQueryClient } from '@tanstack/react-query';
import { Hash } from 'viem';

interface UseTransactionWatcherParams {
  hash?: Hash;
  chainId?: number;
  enabled?: boolean;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
  onSettled?: () => void;
}

/**
 * Enhanced hook to watch a transaction and automatically refresh relevant balance data when confirmed
 * This ensures the UI updates immediately after transaction confirmation
 */
export function useTransactionWatcher({
  hash,
  chainId,
  enabled = true,
  onSuccess,
  onError,
  onSettled,
}: UseTransactionWatcherParams) {
  const { address } = useAccount();
  const queryClient = useQueryClient();
  
  const refreshBalanceData = useCallback(() => {
    if (!address) return;
    
    console.log('🔄 Refreshing balance data after transaction confirmation for:', address);
    
    // Invalidate wagmi contract read queries
    queryClient.invalidateQueries({
      predicate: (query: any) => {
        const queryKey = query.queryKey;
        if (!Array.isArray(queryKey)) return false;
        
        // Target wagmi useContractRead queries and balance-related queries
        return queryKey.some((key: any) => {
          if (typeof key === 'string') {
            return key === 'useContractRead' || 
                   key.toLowerCase().includes('balance') || 
                   key.toLowerCase().includes('balanceof');
          }
          if (typeof key === 'object' && key?.entity === 'readContract') {
            return true;
          }
          return false;
        });
      },
    });
    
    // Invalidate specific balance-related queries
    queryClient.invalidateQueries(['fetch_badge_nft', address]);
    queryClient.invalidateQueries(['fetch_badge_history', address]);
    queryClient.invalidateQueries(['fetch_power_level', address]);
    queryClient.invalidateQueries(['fetch_power_level_2', address]);
    queryClient.invalidateQueries(['fetch_user_power_level', address]);
    
    console.log('✅ Balance data refresh triggered successfully');
  }, [address, queryClient]);

  const { isLoading, isError, error } = useWaitForTransaction({
    hash,
    chainId,
    enabled: enabled && !!hash,
    onSuccess: (data: any) => {
      console.log('✅ Transaction confirmed successfully:', hash);
      // Refresh balance data after successful transaction
      setTimeout(() => {
        refreshBalanceData();
      }, 1000); // Small delay to ensure blockchain state is updated
      onSuccess?.();
    },
    onError: (error: any) => {
      console.log('❌ Transaction failed:', hash, error);
      onError?.(error);
    },
    onSettled: () => {
      onSettled?.();
    },
  });

  return {
    isLoading,
    isError,
    error,
    refreshBalanceData,
  };
}

/**
 * Simplified hook for manual balance refresh
 * This is useful for components that need to manually trigger balance updates
 */
export function useAutomaticBalanceRefresh() {
  const { address } = useAccount();
  const queryClient = useQueryClient();

  const refreshBalances = useCallback(() => {
    if (!address) {
      console.warn('No address connected, cannot refresh balances');
      return;
    }
    
    console.log('🔄 Manually refreshing all balance data for:', address);
    
    // Invalidate all contract read queries
    queryClient.invalidateQueries({
      predicate: (query: any) => {
        const queryKey = query.queryKey;
        if (!Array.isArray(queryKey)) return false;
        
        return queryKey.some((key: any) => {
          if (typeof key === 'string') {
            return key === 'useContractRead' || 
                   key.toLowerCase().includes('balance') || 
                   key.toLowerCase().includes('balanceof');
          }
          if (typeof key === 'object' && key?.entity === 'readContract') {
            return true;
          }
          return false;
        });
      },
    });
    
    // Invalidate specific application queries
    queryClient.invalidateQueries(['fetch_badge_nft', address]);
    queryClient.invalidateQueries(['fetch_badge_history', address]);
    queryClient.invalidateQueries(['fetch_power_level', address]);
    queryClient.invalidateQueries(['fetch_power_level_2', address]);
    queryClient.invalidateQueries(['fetch_user_power_level', address]);
    
    console.log('✅ Manual balance refresh completed');
  }, [address, queryClient]);

  return { refreshBalances };
}

export default useTransactionWatcher;
