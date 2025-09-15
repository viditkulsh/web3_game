import React from 'react';
import { useAccount } from 'wagmi';
import { useBABTBalanceOf } from '@/hooks/useContract';
import { useBalance } from '@/hooks/BalanceProvider';
import { useAutomaticBalanceRefresh } from '@/hooks/useTransactionWatcher';
import Button from '@/components/button';

/**
 * Example component demonstrating automatic balance updates after transactions
 * This component shows how balance data is automatically refreshed when transactions are confirmed
 */
export function BalanceDemo() {
  const { address } = useAccount();
  const { data: balance, refetch } = useBABTBalanceOf({ address });
  const { refreshAllBalances, trackTransaction } = useBalance();
  const { refreshBalances } = useAutomaticBalanceRefresh();

  if (!address) {
    return (
      <div className="p-4 border border-gray-300 rounded">
        <h3 className="text-lg font-semibold mb-2">Balance Demo</h3>
        <p className="text-gray-600">Please connect your wallet to see balance updates in action.</p>
      </div>
    );
  }

  return (
    <div className="p-4 border border-gray-300 rounded">
      <h3 className="text-lg font-semibold mb-2">Balance Demo</h3>
      <div className="mb-4">
        <p className="text-sm text-gray-600">Address: {address}</p>
        <p className="text-sm text-gray-600">
          BABT Balance: {balance ? balance.toString() : 'Loading...'}
        </p>
      </div>
      
      <div className="space-y-2">
        <Button
          type="bordered"
          onClick={() => refetch()}
          className="mr-2"
        >
          Manual Refetch (Hook Level)
        </Button>
        
        <Button
          type="bordered"
          onClick={refreshBalances}
          className="mr-2"
        >
          Manual Refresh (Component Level)
        </Button>
        
        <Button
          type="bordered"
          onClick={refreshAllBalances}
        >
          Manual Refresh (Global Level)
        </Button>
      </div>
      
      <div className="mt-4 p-3 bg-blue-50 rounded">
        <h4 className="font-medium text-blue-800">How it works:</h4>
        <ul className="text-sm text-blue-700 mt-1 space-y-1">
          <li>• Balances update automatically after confirmed transactions</li>
          <li>• No manual refresh needed - happens in background</li>
          <li>• Works for both mainnet and testnet environments</li>
          <li>• Manual refresh options available for testing</li>
        </ul>
      </div>
    </div>
  );
}

export default BalanceDemo;
