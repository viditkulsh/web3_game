import { useEffect, useCallback, useRef } from 'react';
import { useAccount, usePublicClient, useBlockNumber } from 'wagmi';
import { useQueryClient } from '@tanstack/react-query';
import { Hash } from 'viem';

/**
 * Optimized hook that monitors blockchain activity for the connected address
 * and automatically refreshes balance data when relevant transactions are detected
 */
export function useBalanceMonitor(options: { enabled?: boolean; aggressive?: boolean } = {}) {
  const { enabled = true, aggressive = false } = options;
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const queryClient = useQueryClient();
  const { data: blockNumber } = useBlockNumber({ 
    watch: enabled && aggressive, // Only watch blocks in aggressive mode
    pollingInterval: aggressive ? undefined : 30000, // Poll every 30 seconds in normal mode
  });
  const lastProcessedBlockRef = useRef<bigint | undefined>();
  const processingRef = useRef<boolean>(false);

  const refreshBalanceData = useCallback(() => {
    if (!address) return;
    
    console.log('🔄 Refreshing balance data for address:', address);
    
    // Invalidate all balance-related queries to force refetch
    queryClient.invalidateQueries(['useContractRead']);
    queryClient.invalidateQueries(['fetch_badge_nft', address]);
    queryClient.invalidateQueries(['fetch_badge_history', address]);
    queryClient.invalidateQueries(['fetch_power_level', address]);
    queryClient.invalidateQueries(['fetch_power_level_2', address]);
    queryClient.invalidateQueries(['fetch_user_power_level', address]);
    
    // Invalidate specific balance queries
    queryClient.invalidateQueries({
      predicate: (query: any) => {
        const queryKey = query.queryKey;
        if (!Array.isArray(queryKey)) return false;
        
        return queryKey.some((key: any) => {
          if (typeof key === 'string') {
            return key.toLowerCase().includes('balance') || 
                   key.toLowerCase().includes('balanceof');
          }
          return false;
        });
      },
    });
  }, [address, queryClient]);

  // Only monitor new blocks in aggressive mode and when enabled
  useEffect(() => {
    if (!enabled || !aggressive || !address || !publicClient || !blockNumber || processingRef.current) return;
    
    const processBlock = async (currentBlockNumber: bigint) => {
      if (processingRef.current) return;
      processingRef.current = true;
      
      try {
        // Don't process the same block twice
        if (lastProcessedBlockRef.current === currentBlockNumber) return;
        lastProcessedBlockRef.current = currentBlockNumber;
        
        // Only check last few blocks to avoid overwhelming the RPC
        const blocksToCheck = currentBlockNumber > 5n ? 3 : 1;
        let hasRelevantTransaction = false;

        for (let i = 0; i < blocksToCheck && !hasRelevantTransaction; i++) {
          const blockToCheck = currentBlockNumber - BigInt(i);
          
          const block = await publicClient.getBlock({
            blockNumber: blockToCheck,
            includeTransactions: false, // Only get hashes for performance
          });

          if (!block.transactions || block.transactions.length === 0) continue;

          // Sample check - only check first few transactions for performance
          const transactionsToCheck = block.transactions.slice(0, Math.min(10, block.transactions.length));

          for (const txHash of transactionsToCheck) {
            try {
              const tx = await publicClient.getTransaction({ hash: txHash as Hash });
              if (tx.from?.toLowerCase() === address.toLowerCase() || 
                  tx.to?.toLowerCase() === address.toLowerCase()) {
                hasRelevantTransaction = true;
                console.log('📦 Detected transaction in block', blockToCheck.toString(), 'for address', address);
                break;
              }
            } catch (error) {
              // Skip failed transaction fetches
              continue;
            }
          }
        }

        if (hasRelevantTransaction) {
          refreshBalanceData();
        }
      } catch (error) {
        console.warn('Error processing block for balance updates:', error);
      } finally {
        processingRef.current = false;
      }
    };

    processBlock(blockNumber);
  }, [enabled, aggressive, address, publicClient, blockNumber, refreshBalanceData]);

  return {
    refreshBalanceData,
    currentBlock: blockNumber,
    isProcessing: processingRef.current,
  };
}

/**
 * Hook to manually track specific transaction hashes and refresh balances when they confirm
 * This is useful for components that initiate transactions
 */
export function useTransactionTracker() {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const queryClient = useQueryClient();
  const trackedTransactionsRef = useRef<Set<Hash>>(new Set());

  const refreshBalanceData = useCallback(() => {
    if (!address) return;
    
    console.log('🔄 Refreshing balance data after transaction confirmation');
    
    // Invalidate all balance-related queries
    queryClient.invalidateQueries(['useContractRead']);
    queryClient.invalidateQueries(['fetch_badge_nft', address]);
    queryClient.invalidateQueries(['fetch_badge_history', address]);
    queryClient.invalidateQueries(['fetch_power_level', address]);
    queryClient.invalidateQueries(['fetch_power_level_2', address]);
    queryClient.invalidateQueries(['fetch_user_power_level', address]);
    
    // Invalidate balance queries
    queryClient.invalidateQueries({
      predicate: (query: any) => {
        const queryKey = query.queryKey;
        if (!Array.isArray(queryKey)) return false;
        
        return queryKey.some((key: any) => {
          if (typeof key === 'string') {
            return key.toLowerCase().includes('balance') || 
                   key.toLowerCase().includes('balanceof');
          }
          return false;
        });
      },
    });
  }, [address, queryClient]);

  const trackTransaction = useCallback(async (hash: Hash) => {
    if (!publicClient || trackedTransactionsRef.current.has(hash)) return;
    
    trackedTransactionsRef.current.add(hash);
    console.log('👀 Tracking transaction:', hash);

    try {
      // Wait for transaction to be confirmed
      const receipt = await publicClient.waitForTransactionReceipt({
        hash,
        confirmations: 1,
      });

      if (receipt.status === 'success') {
        console.log('✅ Transaction confirmed:', hash);
        refreshBalanceData();
      } else {
        console.log('❌ Transaction failed:', hash);
      }
    } catch (error) {
      console.warn('Error waiting for transaction:', hash, error);
    } finally {
      trackedTransactionsRef.current.delete(hash);
    }
  }, [publicClient, refreshBalanceData]);

  return {
    trackTransaction,
    refreshBalanceData,
    trackedTransactions: Array.from(trackedTransactionsRef.current),
  };
}

export default useBalanceMonitor;
