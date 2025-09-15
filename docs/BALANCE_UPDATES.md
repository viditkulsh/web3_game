# Automatic Balance Updates Implementation

This implementation provides automatic balance updates after token transfers and other blockchain transactions. The system listens for transaction confirmations and automatically refreshes balance data without requiring manual page refreshes.

## Features

- ✅ Automatic balance updates after transaction confirmation
- ✅ Works with both mainnet and testnet environments
- ✅ No manual page refresh required
- ✅ Compatible with wagmi v1 and ethers v5
- ✅ Supports multiple types of balance queries
- ✅ Optimized performance with smart caching

## Architecture

The implementation consists of several key components:

1. **useTransactionWatcher** - Watches specific transactions and refreshes balances when confirmed
2. **useBalanceMonitor** - Monitors blockchain for any transactions involving the user's address
3. **useTransactionTracker** - Manually tracks specific transaction hashes
4. **BalanceProvider** - Global provider for balance management across the application
5. **Enhanced useBABTBalanceOf** - Updated with watching and caching capabilities

## Implementation Details

### 1. Transaction Watching

The `useTransactionWatcher` hook enhances the existing `useWaitForTransaction` pattern:

```typescript
import { useTransactionWatcher } from '@/hooks/useTransactionWatcher';

const { isLoading, refreshBalanceData } = useTransactionWatcher({
  hash: transactionHash,
  chainId: selectedChain?.id,
  onSuccess: () => {
    console.log('Transaction confirmed and balances refreshed!');
  },
});
```

### 2. Balance Monitoring

The `useBalanceMonitor` hook automatically detects relevant transactions:

```typescript
import { useBalanceMonitor } from '@/hooks/useBalanceMonitor';

function MyComponent() {
  // This automatically monitors blockchain activity
  const { refreshBalanceData, currentBlock } = useBalanceMonitor();
  
  // Component will automatically update when transactions are detected
  return <div>Current block: {currentBlock?.toString()}</div>;
}
```

### 3. Manual Transaction Tracking

For components that initiate transactions, use `useTransactionTracker`:

```typescript
import { useTransactionTracker } from '@/hooks/useBalanceMonitor';

function TransferComponent() {
  const { trackTransaction } = useTransactionTracker();
  
  const handleTransfer = async () => {
    const hash = await performTransfer();
    trackTransaction(hash); // This will auto-refresh balances when confirmed
  };
}
```

### 4. Global Balance Management

The `BalanceProvider` component (already integrated in Layout) provides global balance management:

```typescript
import { useBalance } from '@/hooks/BalanceProvider';

function AnyComponent() {
  const { refreshAllBalances, trackTransaction } = useBalance();
  
  // These functions are available throughout the application
}
```

## Integration Examples

### Bridge Component Integration

The BridgeSwitch component has been updated to automatically track transactions:

```typescript
const approveAll = async () => {
  try {
    const transactionHash = await NFTContract.write.setApprovalForAll([bridgeAddress, true]);
    setApproveHash(transactionHash);
    
    // Track the transaction for automatic balance updates
    trackTransaction(transactionHash);
  } catch (error) {
    console.log(error);
  }
};
```

### Balance Display Component

The Web3StatusInner component now includes automatic monitoring:

```typescript
function Web3StatusInner() {
  const { data: balance } = useBABTBalanceOf({ address });
  
  // Enable automatic balance monitoring for this component
  useBalanceMonitor();
  
  // Balance will update automatically after transactions
  return <div>Balance: {balance?.toString()}</div>;
}
```

## Updated Contract Hook

The `useBABTBalanceOf` hook has been enhanced with watching and caching:

```typescript
export function useBABTBalanceOf({ address }: { address?: Address }) {
  return useContractRead({
    address: babtAddress,
    abi: babtABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    enabled: !!address,
    watch: true,           // Enable watching for changes
    cacheTime: 10000,      // 10 seconds cache
    staleTime: 5000,       // 5 seconds before considering stale
  });
}
```

## Testing

To test the implementation:

1. **Connect your wallet** to the application
2. **Perform a token transfer** (e.g., bridge a badge, approve tokens)
3. **Observe the balance** - it should update automatically within seconds of confirmation
4. **Check the console** - you'll see logs indicating when balance refreshes occur

### Manual Testing Options

For testing purposes, several manual refresh methods are available:

```typescript
// Hook level refresh
const { refetch } = useBABTBalanceOf({ address });
refetch();

// Component level refresh  
const { refreshBalances } = useAutomaticBalanceRefresh();
refreshBalances();

// Global level refresh
const { refreshAllBalances } = useBalance();
refreshAllBalances();
```

## Performance Considerations

The implementation includes several optimizations:

- **Smart Query Invalidation**: Only invalidates relevant balance-related queries
- **Debounced Updates**: Prevents excessive refresh calls
- **Conditional Monitoring**: Only monitors when user is connected
- **Efficient Block Processing**: Checks transactions efficiently without overloading the RPC

## Browser Console Logs

When working correctly, you'll see console logs like:

```
👀 Tracking transaction: 0x123...
✅ Transaction confirmed: 0x123...
🔄 Refreshing balance data for address: 0xabc...
📦 Detected transaction in block 18123456 for address 0xabc...
✅ Balance data refresh triggered successfully
```

## Performance Optimizations

The implementation has been optimized to address loading time issues:

### Bridge Loading Performance
- **Conditional Monitoring**: Balance monitoring is now configurable (aggressive vs. lightweight)
- **Loading States**: Bridge component shows loading indicator while fetching initial data
- **Reduced RPC Calls**: Disabled continuous watching in favor of targeted invalidation
- **Smart Caching**: Optimized cache timings to reduce redundant blockchain calls

### Monitoring Modes
```typescript
// Lightweight mode (default) - polls every 30 seconds
useBalanceMonitor({ enabled: true, aggressive: false });

// Aggressive mode - watches every block (use sparingly)
useBalanceMonitor({ enabled: true, aggressive: true });
```

### Performance Configuration
The system uses optimized defaults:
- **Polling Interval**: 30 seconds instead of real-time
- **Block Checking**: Only examines last 3 blocks
- **Transaction Sampling**: Checks maximum 10 transactions per block
- **Cache Duration**: 30 seconds for balance queries
- **Stale Time**: 15 seconds before considering data outdated

## Troubleshooting

If balances aren't updating automatically:

1. **Check the console** for error messages
2. **Verify the transaction hash** is being tracked properly
3. **Ensure the user's address** is connected
4. **Check network connectivity** to the blockchain RPC
5. **Try a manual refresh** to verify the queries work

## Files Modified/Created

### New Files:
- `hooks/useTransactionWatcher.ts` - Enhanced transaction watching
- `hooks/useBalanceMonitor.ts` - Blockchain monitoring
- `hooks/BalanceProvider.tsx` - Global balance management
- `components/balance/BalanceDemo.tsx` - Demo component

### Modified Files:
- `components/web3/Web3StatusInner.tsx` - Added balance monitoring
- `components/bridge/BridgeSwitch.tsx` - Added transaction tracking
- `components/layout/index.tsx` - Added BalanceProvider
- `hooks/useContract.ts` - Enhanced balance hook with watching

## Future Enhancements

Potential improvements for future versions:

- WebSocket-based real-time updates
- More granular balance type detection
- Support for ERC-1155 and other token standards
- Analytics for balance update performance
- User preferences for update frequency
