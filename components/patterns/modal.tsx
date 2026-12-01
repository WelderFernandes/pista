"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Título para leitores de tela. Não é exibido; o conteúdo define o layout. */
  title: string
  children: React.ReactNode
  /** Classes do contêiner de tela cheia (ex.: alinhar no rodapé em mobile). */
  className?: string
}

/**
 * Modal de tela cheia com sobreposição, centralizado e fechável com Esc.
 * Substitui os overlays `fixed inset-0` escritos à mão. O conteúdo filho
 * mantém seu próprio card, então o visual interno não muda.
 */
export function Modal({ open, onOpenChange, title, children, className }: ModalProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-md dark:bg-black/60" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            "fixed inset-0 z-50 flex items-center justify-center p-4 outline-none",
            className
          )}
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
