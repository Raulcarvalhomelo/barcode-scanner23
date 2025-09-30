"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Search, ArrowLeft } from "lucide-react"

interface ManualInputProps {
  onCodeSubmitted: (code: string) => void
  onBack: () => void
}

export function ManualInput({ onCodeSubmitted, onBack }: ManualInputProps) {
  const [code, setCode] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!code.trim()) {
      return
    }

    setIsLoading(true)
    try {
      await onCodeSubmitted(code.trim())
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">Digitar Código</h3>
          <p className="text-sm text-muted-foreground">Digite o código de barras ou código do produto</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="code">Código</Label>
            <Input
              id="code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Digite o código aqui..."
              className="text-lg"
              autoFocus
            />
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onBack} className="flex-1 bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>

            <Button type="submit" disabled={!code.trim() || isLoading} className="flex-1">
              <Search className="w-4 h-4 mr-2" />
              {isLoading ? "Procurando..." : "Procurar"}
            </Button>
          </div>
        </form>
      </div>
    </Card>
  )
}
