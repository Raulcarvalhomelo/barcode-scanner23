"use client"

import { useState } from "react"
import { BarcodeScanner } from "@/components/barcode-scanner"
import { ManualInput } from "@/components/manual-input"
import { ProductEdit } from "@/components/product-edit"
import { ConfirmationDialog } from "@/components/confirmation-dialog"
import { ProductNotFoundDialog } from "@/components/product-not-found-dialog"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Keyboard, ArrowLeft } from "lucide-react"
import { toast } from "@/hooks/use-toast"

export interface Product {
  barras: string
  codigo: string
  descricao: string
  fabricante: string
  qtde: number
  precoc: number
  precov: number
  data_alteracao: string | null
}

export default function Home() {
  const [currentView, setCurrentView] = useState<"scanner" | "manual" | "edit">("scanner")
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [pendingChanges, setPendingChanges] = useState<{ oldQtde: number; newQtde: number } | null>(null)
  const [showNotFoundDialog, setShowNotFoundDialog] = useState(false)
  const [notFoundCode, setNotFoundCode] = useState("")

  // Função para reproduzir sons de feedback
  const playSound = (type: "success" | "error") => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    if (type === "success") {
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
      oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1)
    } else {
      oscillator.frequency.setValueAtTime(300, audioContext.currentTime)
      oscillator.frequency.setValueAtTime(200, audioContext.currentTime + 0.1)
    }

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.2)
  }

  // Função para buscar produto no banco de dados
  const searchProduct = async (code: string): Promise<Product | null> => {
    try {
      const response = await fetch("/api/products/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      })

      if (!response.ok) {
        throw new Error("Erro na busca do produto")
      }

      const data = await response.json()
      return data.product || null
    } catch (error) {
      console.error("Erro ao buscar produto:", error)
      toast({
        title: "Erro de Conexão",
        description: "Não foi possível conectar ao banco de dados",
        variant: "destructive",
      })
      return null
    }
  }

  // Função para verificar se produto foi alterado recentemente
  const checkRecentChanges = (dataAlteracao: string | null): boolean => {
    if (!dataAlteracao) return false

    const alteracao = new Date(dataAlteracao)
    const agora = new Date()
    const diferencaHoras = (agora.getTime() - alteracao.getTime()) / (1000 * 60 * 60)

    return diferencaHoras < 48
  }

  // Handler para código escaneado ou digitado
  const handleCodeScanned = async (code: string) => {
    const product = await searchProduct(code)

    if (!product) {
      playSound("error")
      setNotFoundCode(code)
      setShowNotFoundDialog(true)
      return
    }

    playSound("success")

    // Verificar se foi alterado recentemente
    if (product.data_alteracao && checkRecentChanges(product.data_alteracao)) {
      const alteracao = new Date(product.data_alteracao).toLocaleString("pt-BR")
      const continuar = window.confirm(
        `Este produto já foi alterado em ${alteracao}. Deseja continuar com uma nova alteração?`,
      )

      if (!continuar) {
        setCurrentView("scanner")
        return
      }
    }

    setCurrentProduct(product)
    setCurrentView("edit")
  }

  // Handler para salvar alterações
  const handleSaveChanges = (newQtde: number) => {
    if (!currentProduct) return

    setPendingChanges({
      oldQtde: currentProduct.qtde,
      newQtde: newQtde,
    })
    setShowConfirmation(true)
  }

  // Handler para confirmar alterações
  const handleConfirmChanges = async () => {
    if (!currentProduct || !pendingChanges) return

    try {
      console.log("[v0] Estado atual do currentProduct:", currentProduct)
      console.log("[v0] Estado atual do pendingChanges:", pendingChanges)
      console.log("[v0] Código do produto:", currentProduct.barras)
      console.log("[v0] Nova quantidade:", pendingChanges.newQtde)

      const requestData = {
        barras: currentProduct.barras,
        qtde: pendingChanges.newQtde,
        forceUpdate: true,
      }

      console.log("[v0] Dados que serão enviados para API:", requestData)

      const response = await fetch("/api/products/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      })

      if (!response.ok) {
        let errorMessage = "Erro ao salvar alterações"
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorMessage
        } catch (parseError) {
          // Se não conseguir fazer parse do JSON, usa mensagem padrão
          console.error("Erro ao fazer parse da resposta:", parseError)
        }
        throw new Error(errorMessage)
      }

      toast({
        title: "Alteração salva",
        description: `Quantidade alterada de ${pendingChanges.oldQtde} para ${pendingChanges.newQtde}`,
      })

      setShowConfirmation(false)
      setPendingChanges(null)
      setCurrentProduct(null)
      setCurrentView("scanner")
    } catch (error) {
      console.error("Erro ao salvar:", error)
      toast({
        title: "Erro ao salvar",
        description: error instanceof Error ? error.message : "Não foi possível salvar as alterações",
        variant: "destructive",
      })
    }
  }

  // Handler para cancelar alterações
  const handleCancelChanges = () => {
    setShowConfirmation(false)
    setPendingChanges(null)
  }

  const handleCloseNotFoundDialog = () => {
    setShowNotFoundDialog(false)
    setNotFoundCode("")
  }

  const handleTryAgain = () => {
    setShowNotFoundDialog(false)
    setNotFoundCode("")
    setCurrentView("scanner")
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-foreground">Scanner de Estoque</h1>

          {currentView !== "scanner" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCurrentView("scanner")
                setCurrentProduct(null)
              }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          )}
        </div>

        {/* Scanner View */}
        {currentView === "scanner" && (
          <div className="space-y-4">
            <Card className="p-6">
              <BarcodeScanner onCodeScanned={handleCodeScanned} />
            </Card>

            <Button variant="secondary" size="lg" className="w-full" onClick={() => setCurrentView("manual")}>
              <Keyboard className="w-5 h-5 mr-2" />
              Digitar Código
            </Button>
          </div>
        )}

        {/* Manual Input View */}
        {currentView === "manual" && (
          <ManualInput onCodeSubmitted={handleCodeScanned} onBack={() => setCurrentView("scanner")} />
        )}

        {/* Product Edit View */}
        {currentView === "edit" && currentProduct && (
          <ProductEdit
            product={currentProduct}
            onSave={handleSaveChanges}
            onCancel={() => {
              setCurrentProduct(null)
              setCurrentView("scanner")
            }}
          />
        )}

        {/* Confirmation Dialog */}
        {showConfirmation && pendingChanges && (
          <ConfirmationDialog
            oldValue={pendingChanges.oldQtde}
            newValue={pendingChanges.newQtde}
            onConfirm={handleConfirmChanges}
            onCancel={handleCancelChanges}
          />
        )}

        {/* Product Not Found Dialog */}
        {showNotFoundDialog && (
          <ProductNotFoundDialog code={notFoundCode} onClose={handleCloseNotFoundDialog} onTryAgain={handleTryAgain} />
        )}
      </div>
    </div>
  )
}
