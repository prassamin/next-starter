'use client';

import { cn, Modal } from '@heroui/react';
import { LuLoaderCircle, LuX } from 'react-icons/lu';

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
  isLoading?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDanger = false,
  isLoading = false,
}: ConfirmModalProps) {
  return (
    <Modal>
      <Modal.Backdrop
        isOpen={isOpen}
        onOpenChange={(open) => !open && !isLoading && onClose()}
        isDismissable={!isLoading}
        variant='opaque'
      >
        <Modal.Container size='md'>
          <Modal.Dialog className='mx-auto w-full max-w-lg overflow-hidden rounded-[26px] border border-border bg-surface p-0! text-foreground shadow-2xl'>
            {/* Top Window Bar */}
            <div className='flex items-center justify-between px-4 pt-3.5 pb-2 select-none'>
              <span className='truncate pr-4 text-xs font-medium text-muted'>
                {title}
              </span>
              <button
                type='button'
                onClick={onClose}
                disabled={isLoading}
                aria-label='Close'
                className='flex size-6 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-secondary hover:text-foreground disabled:opacity-50'
              >
                <LuX className='size-3.5' />
              </button>
            </div>

            {/* Inner Inset Content Card */}
            <div className='mx-2 mb-2 flex flex-col gap-5 rounded-3xl border border-border bg-surface-secondary/60 p-4 sm:p-5'>
              <div className='space-y-2'>
                <h3 className='font-sans text-xl/snug font-bold tracking-tight text-foreground sm:text-2xl'>
                  {title}
                </h3>
                <p className='font-sans text-xs/relaxed text-muted sm:text-sm'>
                  {description}
                </p>
              </div>

              {/* Bottom Actions Row */}
              <div className='flex items-center justify-end gap-3 pt-6 sm:gap-4'>
                <button
                  type='button'
                  onClick={onClose}
                  disabled={isLoading}
                  className='cursor-pointer rounded-xl px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-foreground disabled:opacity-50'
                >
                  {cancelText}
                </button>

                <button
                  type='button'
                  onClick={onConfirm}
                  disabled={isLoading}
                  className={cn(
                    'flex cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold shadow-md transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-50',
                    isDanger
                      ? 'bg-danger text-danger-foreground hover:opacity-90'
                      : 'bg-accent text-accent-foreground hover:opacity-90',
                  )}
                >
                  {isLoading && (
                    <LuLoaderCircle className='size-4 animate-spin' />
                  )}
                  <span>{confirmText}</span>
                </button>
              </div>
            </div>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

export default ConfirmModal;
