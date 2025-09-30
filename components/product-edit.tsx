"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Save, X } from "lucide-react"
import type { Product } from "@/app/page"

interface ProductEditProps {
  product: Product
  onSave: (newQtde: number) => void
  onCancel: () => void
}

export function ProductEdit({ product, onSave, onCancel }: ProductEditProps) {
  const [qtde, setQtde] = useState(product.qtde.toString())
  const [hasChanges, setHasChanges] = useState(false)

  const handleQtdeChange = (value: string) => {
    // Permitir apenas números positivos
    const numericValue = value.replace(/[^0-9]/g, "")
    setQtde(numericValue)
    setHasChanges(numericValue !== product.qtde.toString())
  }

  const handleSave = () => {
    const newQtde = Number.parseInt(qtde)
    onSave(newQtde)
  }

  const handleCancel = () => {
    if (hasChanges) {
      const confirmCancel = window.confirm("Deseja cancelar as alterações?")
      if (confirmCancel) {
        onCancel()
      }
    } else {
      onCancel()
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Informações do Produto</h3>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Código de Barras</Label>
              <p className="text-sm font-mono">{product.barras}</p>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Código</Label>
              <p className="text-sm font-mono">{product.codigo}</p>
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium text-muted-foreground">Descrição</Label>
            <p className="text-sm">{product.descricao}</p>
          </div>

          <div>
            <Label className="text-sm font-medium text-muted-foreground">Fabricante</Label>
            <p className="text-sm">{product.fabricante}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Preço Custo</Label>
              <p className="text-sm">R$ {product.precoc.toFixed(2)}</p>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Preço Venda</Label>
              <p className="text-sm">R$ {product.precov.toFixed(2)}</p>
            </div>
          </div>

          {product.data_alteracao && (
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Última Alteração</Label>
              <p className="text-sm">{new Date(product.data_alteracao).toLocaleString("pt-BR")}</p>
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Alterar Quantidade</h3>

        <div className="space-y-4">
          <div>
            <Label htmlFor="qtde">Quantidade Atual: {product.qtde}</Label>
            <Input
              id="qtde"
              type="text"
              value={qtde}
              onChange={(e) => handleQtdeChange(e.target.value)}
              placeholder="Nova quantidade"
              className="text-lg"
              autoFocus
            />
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel} className="flex-1 bg-transparent">
              <X className="w-4 h-4 mr-2" />
              Cancelar
            </Button>

            <Button onClick={handleSave} disabled={!hasChanges || qtde === ""} className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              Salvar
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
