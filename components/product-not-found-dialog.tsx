"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { AlertTriangle, X } from "lucide-react"

interface ProductNotFoundDialogProps {
  code: string
  onClose: () => void
  onTryAgain: () => void
}

export function ProductNotFoundDialog({ code, onClose, onTryAgain }: ProductNotFoundDialogProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-sm p-6 bg-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-6 h-6 text-red-500" />
            <h2 className="text-lg font-semibold text-gray-900">Produto Não Encontrado</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          <div className="text-center">
            <p className="text-gray-600 mb-2">O código escaneado não foi encontrado:</p>
            <div className="bg-gray-100 p-3 rounded-lg">
              <code className="text-lg font-mono text-gray-900">{code}</code>
            </div>
          </div>

          <div className="text-sm text-gray-500 space-y-1">
            <p>• Verifique se o código está correto</p>
            <p>• Certifique-se de que o produto está cadastrado</p>
            <p>• Tente escanear novamente com melhor iluminação</p>
          </div>

          <div className="flex space-x-2 pt-2">
            <Button variant="outline" className="flex-1 bg-transparent" onClick={onClose}>
              Fechar
            </Button>
            <Button className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={onTryAgain}>
              Tentar Novamente
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
