import { type NextRequest, NextResponse } from "next/server"
import { updateProductQuantity, checkRecentUpdate } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { barras,codigo, qtde, forceUpdate } = await request.json()

    console.log("[v0] Dados recebidos na API:", { barras, codigo, qtde, forceUpdate, qtdeType: typeof qtde })

    if (!barras || qtde === undefined || qtde === null) {
      console.log("[v0] Validação falhou - barras:", barras, "qtde:", qtde)
      return NextResponse.json({ error: "Código e quantidade são obrigatórios" }, { status: 400 })
    }

    const quantidadeNumerica = typeof qtde === "string" ? Number.parseFloat(qtde) : qtde

    if (isNaN(quantidadeNumerica) || quantidadeNumerica < 0) {
      return NextResponse.json({ error: "Quantidade deve ser um número válido e não negativo" }, { status: 400 })
    }

    console.log("[v0] Atualizando produto:", barras, "com quantidade:", quantidadeNumerica, "forceUpdate:", forceUpdate)

    if (!forceUpdate) {
      const hasRecentUpdate = await checkRecentUpdate(barras)

      if (hasRecentUpdate) {
        return NextResponse.json(
          {
            error: "Este produto foi alterado recentemente (últimas 48h). Verifique se a alteração é necessária.",
            warning: true,
          },
          { status: 409 },
        )
      }
    }

    const success = await updateProductQuantity(barras, codigo, quantidadeNumerica)

    if (success) {
      console.log("[v0] Produto atualizado com sucesso:", barras, codigo, "nova quantidade:", quantidadeNumerica)
      return NextResponse.json({
        success: true,
        message: "Produto atualizado com sucesso",
      })
    } else {
      return NextResponse.json({ error: "Falha na atualização do produto" }, { status: 500 })
    }
  } catch (error) {
    console.error("[v0] Erro na atualização do produto:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
