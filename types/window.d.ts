// src/types/window.d.ts
interface Window {
  ethereum?: {
    // 钱包检测属性
    isMetaMask?: boolean;
    isTokenPocket?: boolean;
    isTrust?: boolean;
    isCoinbaseWallet?: boolean;
    isRabby?: boolean;
    isBraveWallet?: boolean;
    isPhantom?: boolean;
    isBitKeep?: boolean;
    isOkxWallet?: boolean;
    isOneInch?: boolean;
    isWalletConnect?: boolean;
    isFrame?: boolean;
    isTally?: boolean;
    isAvalanche?: boolean;
    isBackpack?: boolean;
    isBitget?: boolean;
    isBlocto?: boolean;
    isBrave?: boolean;
    isCoin98?: boolean;
    isDawn?: boolean;
    isEnkrypt?: boolean;
    isExodus?: boolean;
    isFordefi?: boolean;
    isFrontier?: boolean;
    isGamestop?: boolean;
    isHyperPay?: boolean;
    isImToken?: boolean;
    isKaikas?: boolean;
    isMathWallet?: boolean;
    isNabox?: boolean;
    isNami?: boolean;
    isNufi?: boolean;
    isOpera?: boolean;
    isPortal?: boolean;
    isRainbow?: boolean;
    isSafe?: boolean;
    isSafePal?: boolean;
    isSlope?: boolean;
    isSnap?: boolean;
    isSpot?: boolean;
    isSubWallet?: boolean;
    isTalisman?: boolean;
    isTokenary?: boolean;
    isWalletLink?: boolean;
    isWeb3?: boolean;
    isZerion?: boolean;
    
    // 核心方法 - 更详细的类型定义
    request: <T = any>(args: {
      method: string;
      params?: any[];
    }) => Promise<T>;
    
    // 事件监听
    on: (event: string, callback: (...args: any[]) => void) => void;
    removeListener: (event: string, callback: (...args: any[]) => void) => void;
    addEventListener: (event: string, callback: (...args: any[]) => void) => void;
    removeEventListener: (event: string, callback: (...args: any[]) => void) => void;
    
    // 其他常用方法
    isConnected?: () => boolean;
    selectedAddress?: string | null;
    chainId?: string;
    networkVersion?: string;
    
    // 事件类型
    on?: (event: 'accountsChanged', callback: (accounts: string[]) => void) => void;
    on?: (event: 'chainChanged', callback: (chainId: string) => void) => void;
    on?: (event: 'connect', callback: (connectInfo: { chainId: string }) => void) => void;
    on?: (event: 'disconnect', callback: (error: { code: number; message: string }) => void) => void;
  };
  
  // Web3.js 库（旧版钱包）
  Web3?: any;
  
  // Trust Wallet
  trustwallet?: any;
}