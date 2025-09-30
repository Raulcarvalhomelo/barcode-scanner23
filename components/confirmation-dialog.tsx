"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Check, X } from "lucide-react"

interface ConfirmationDialogProps {
  oldValue: number
  newValue: number
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmationDialog({ oldValue, newValue, onConfirm, onCancel }: ConfirmationDialogProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="p-6 w-full max-w-sm">
        <div className="text-center space-y-4">
          <h3 className="text-lg font-semibold">Confirmar Alteração</h3>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Quantidade será alterada de:</p>
            <div className="flex items-center justify-center gap-4">
              <span className="text-lg font-mono bg-muted px-3 py-1 rounded">{oldValue}</span>
              <span className="text-muted-foreground">→</span>
              <span className="text-lg font-mono bg-primary text-primary-foreground px-3 py-1 rounded">{newValue}</span>
            </div>
          </div>

          <p className="text-sm text-muted-foreground">Deseja confirmar esta alteração?</p>

          <div className="flex gap-2">
            <Button variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
              <X className="w-4 h-4 mr-2" />
              Não
            </Button>

            <Button onClick={onConfirm} className="flex-1">
              <Check className="w-4 h-4 mr-2" />
              Sim
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
