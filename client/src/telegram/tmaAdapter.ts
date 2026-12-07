/**
 * EthioPass Telegram Mini App (TMA) Web Adapter
 * Enables instant zero-install distribution for millions of Ethiopian students via Telegram.
 */

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initData: string;
        initDataUnsafe: {
          user?: {
            id: number;
            first_name: string;
            last_name?: string;
            username?: string;
            language_code?: string;
          };
        };
        ready: () => void;
        expand: () => void;
        close: () => void;
        HapticFeedback: {
          impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
          notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
        };
        MainButton: {
          text: string;
          show: () => void;
          hide: () => void;
          onClick: (cb: () => void) => void;
        };
        openInvoice?: (url: string, callback: (status: string) => void) => void;
      };
    };
  }
}

export class TelegramMiniApp {
  static isTelegramEnvironment(): boolean {
    return typeof window !== 'undefined' && !!window.Telegram?.WebApp?.initData;
  }

  static initialize(): void {
    if (this.isTelegramEnvironment()) {
      window.Telegram?.WebApp?.ready();
      window.Telegram?.WebApp?.expand();
    }
  }

  static getStudentProfile() {
    if (!this.isTelegramEnvironment()) {
      return { id: 'LOCAL_DEV', firstName: 'Abebe', username: 'student' };
    }
    const user = window.Telegram?.WebApp?.initDataUnsafe.user;
    return {
      id: user?.id ? String(user.id) : 'UNKNOWN_TG_USER',
      firstName: user?.first_name || 'Student',
      username: user?.username || '',
      preferredLanguage: user?.language_code || 'en',
    };
  }

  static triggerHaptic(type: 'success' | 'error' | 'warning') {
    if (this.isTelegramEnvironment()) {
      window.Telegram?.WebApp?.HapticFeedback.notificationOccurred(type);
    }
  }
}
