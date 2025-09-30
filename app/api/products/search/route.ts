import { type NextRequest, NextResponse } from "next/server"
import { searchProduct } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json()

    if (!code) {
      return NextResponse.json({ error: "Código é obrigatório" }, { status: 400 })
    }

    console.log("[v0] Buscando produto com código:", code)

    const product = await searchProduct(code)

    if (!product) {
      return NextResponse.json({ error: "Produto não encontrado" }, { status: 404 })
    }

    // Convert database field names to match frontend expectations
    const formattedProduct = {
      barras: product.BARRAS,
      codigo: product.CODIGO,
      descricao: product.DESCRICAO,
      fabricante: product.FABRICANTE,
      qtde: product.QTDE,
      precoc: product.PRECOC,
      precov: product.PRECOV,
      data_alteracao: product.DATA_ALTERACAO,
    }

    console.log("[v0] Produto encontrado e formatado:", formattedProduct)
    return NextResponse.json({ product: formattedProduct })
  } catch (error) {
    console.error("[v0] Erro na busca do produto:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
