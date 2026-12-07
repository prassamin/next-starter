'use client';

import React, {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';

import ConfirmModal from '@/components/confirm-modal';

export interface ConfirmOptions<T = unknown> {
  /** Modal dialog title */
  title: string;
  /** Detailed description or confirmation message */
  description: string;
  /** Primary button text (default: "Confirm") */
  confirmText?: string;
  /** Cancel button text (default: "Cancel") */
  cancelText?: string;
  /** Whether the action is destructive (shows red alert styling) */
  isDanger?: boolean;
  /** Async callback executed when user clicks confirm */
  onConfirm?: () => T | Promise<T>;
  /** Callback executed when onConfirm resolves successfully; receives its return value */
  onSuccess?: (data: Awaited<T>) => void;
  /** Callback executed when user cancels or closes modal */
  onCancel?: () => void;
  /** Callback executed when onConfirm throws; receives the error */
  onError?: (error: unknown) => void;
  /** Callback executed after onConfirm settles (success or error) */
  onSettled?: () => void;
}

export interface ConfirmContextType {
  /** Trigger confirmation dialog imperatively, resolving with onConfirm's return value on confirm or null on cancel */
  confirm: <T = unknown>(options: ConfirmOptions<T>) => Promise<T | null>;
  /** Whether confirmation action is currently loading */
  isLoading: boolean;
  /** Set loading state manually if needed */
  setIsLoading: (loading: boolean) => void;
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<ConfirmOptions<any>>({
    title: '',
    description: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const resolverRef = useRef<((value: any) => void) | null>(null);

  const settleResolver = useCallback((value: any): boolean => {
    const resolve = resolverRef.current;
    if (!resolve) return false;
    resolverRef.current = null;
    resolve(value);
    return true;
  }, []);

  const confirm = useCallback(
    <T,>(options: ConfirmOptions<T>): Promise<T | null> => {
      // Resolve any previous pending dialog so callers never hang
      settleResolver(null);
      setIsLoading(false);
      setConfig(options as ConfirmOptions<any>);
      setIsOpen(true);
      return new Promise((resolve) => {
        resolverRef.current = resolve;
      });
    },
    [settleResolver],
  );

  const handleConfirm = useCallback(async () => {
    if (isLoading) return;

    if (config.onConfirm) {
      setIsLoading(true);
      try {
        const result = await config.onConfirm();
        settleResolver(result);
        setIsOpen(false);
        config?.onSuccess?.(result);
      } catch (err) {
        console.error('[ConfirmProvider] Error in onConfirm:', err);
        config?.onError?.(err);
        settleResolver(null);
        setIsOpen(false);
      } finally {
        setIsLoading(false);
        config?.onSettled?.();
      }
    } else {
      settleResolver(undefined);
      setIsOpen(false);
      config?.onSuccess?.(undefined);
    }
  }, [config, isLoading, settleResolver]);

  const handleCancel = useCallback(() => {
    if (isLoading) return;
    if (settleResolver(null)) {
      config.onCancel?.();
    }
    setIsOpen(false);
  }, [config, isLoading, settleResolver]);

  return (
    <ConfirmContext.Provider value={{ confirm, isLoading, setIsLoading }}>
      {children}
      <ConfirmModal
        isOpen={isOpen}
        onClose={handleCancel}
        onConfirm={handleConfirm}
        title={config.title}
        description={config.description}
        confirmText={config.confirmText}
        cancelText={config.cancelText}
        isDanger={config.isDanger || false}
        isLoading={isLoading}
      />
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error('useConfirm must be used within a ConfirmProvider');
  }
  return context;
}
