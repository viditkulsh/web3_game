// Performance configuration for balance monitoring system

export const BALANCE_MONITOR_CONFIG = {
  // How often to poll for new blocks when not in aggressive mode (milliseconds)
  POLLING_INTERVAL: 30000, // 30 seconds
  
  // How many recent blocks to check for user transactions
  BLOCKS_TO_CHECK: 3,
  
  // Maximum transactions per block to examine (for performance)
  MAX_TRANSACTIONS_PER_BLOCK: 10,
  
  // Cache duration for balance queries (milliseconds)
  BALANCE_CACHE_TIME: 30000, // 30 seconds
  
  // How long before balance data is considered stale (milliseconds)
  BALANCE_STALE_TIME: 15000, // 15 seconds
  
  // Delay before refreshing balances after transaction confirmation (milliseconds)
  REFRESH_DELAY: 1000, // 1 second
  
  // Whether to enable aggressive monitoring by default
  AGGRESSIVE_MODE_DEFAULT: false,
  
  // Whether to enable balance monitoring on component mount
  AUTO_ENABLE_MONITORING: true,
};

export const PERFORMANCE_TIPS = {
  BRIDGE_LOADING: 'Bridge loading issues are often caused by too many RPC calls. Consider using lighter monitoring modes.',
  BALANCE_UPDATES: 'Balance updates work best with manual transaction tracking rather than continuous block monitoring.',
  RPC_LIMITS: 'Some RPC providers have rate limits. Reduce polling frequency if experiencing issues.',
  CACHING: 'Proper caching can reduce redundant blockchain calls significantly.',
} as const;
