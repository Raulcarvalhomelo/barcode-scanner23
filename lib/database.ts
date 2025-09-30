import * as Firebird from "node-firebird"

const dbConfig = {
  host: "localhost",
  port: 3050,
  database: "D:\\SistemaBKP\\COMERCIO.GDB",
  user: "SYSDBA",
  password: "masterkey",
  lowercase_keys: false,
  role: null,
  pageSize: 4096,
}

export interface Product {
  BARRAS: string
  CODIGO: string
  DESCRICAO: string
  FABRICANTE: string
  QTDE: number
  PRECOC: number
  PRECOV: number
  DATA_ALTERACAO: Date | null
}

export function connectToDatabase(): Promise<any> {
  return new Promise((resolve, reject) => {
    Firebird.attach(dbConfig, (err, db) => {
      if (err) {
        console.error("[v0] Erro ao conectar com o banco:", err)
        reject(err)
      } else {
        console.log("[v0] Conectado ao banco Firebird com sucesso")
        resolve(db)
      }
    })
  })
}

export function searchProduct(code: string): Promise<Product | null> {
  return new Promise(async (resolve, reject) => {
    try {
      const db = await connectToDatabase()

      // Buscar primeiro por código de barras, depois por código
      const query = `
        SELECT BARRAS, CODIGO, DESCRICAO, FABRICANTE, QTDE, PRECOC, PRECOV, DATA_ALTERACAO
        FROM ESTOQUE 
        WHERE BARRAS = ? OR CODIGO = ?
        ROWS 1
      `

      db.query(query, [code, code], (err: any, result: any[]) => {
        db.detach()

        if (err) {
          console.error("[v0] Erro na consulta:", err)
          reject(err)
        } else if (result && result.length > 0) {
          console.log("[v0] Produto encontrado:", result[0])
          resolve(result[0] as Product)
        } else {
          console.log("[v0] Produto não encontrado para código:", code)
          resolve(null)
        }
      })
    } catch (error) {
      console.error("[v0] Erro na busca do produto:", error)
      reject(error)
    }
  })
}

export function updateProductQuantity(barras: string, codigo: string, qtde: number): Promise<boolean> {
  return new Promise(async (resolve, reject) => {
    try {
      const db = await connectToDatabase()

      const query = `
        UPDATE ESTOQUE 
        SET QTDE = ?, DATA_ALTERACAO = CURRENT_TIMESTAMP 
        WHERE BARRAS = ? OR (BARRAS IS NULL AND CODIGO = ?)
      `

      db.query(query, [qtde, barras, barras], (err: any, result: any) => {
        db.detach()

        if (err) {
          console.error("[v0] Erro na atualização:", err)
          reject(err)
        } else {
          console.log("[v0] Produto atualizado com sucesso:", barras, "nova quantidade:", qtde)
          resolve(true)
        }
      })
    } catch (error) {
      console.error("[v0] Erro na atualização do produto:", error)
      reject(error)------
    }
  })
}

export function checkRecentUpdate(barras: string): Promise<boolean> {
  return new Promise(async (resolve, reject) => {
    try {
      const db = await connectToDatabase()

      const query = `
        SELECT DATA_ALTERACAO
        FROM ESTOQUE 
        WHERE (BARRAS = ? OR (BARRAS IS NULL AND CODIGO = ?)) 
        AND DATA_ALTERACAO > DATEADD(-2 DAY TO CURRENT_TIMESTAMP)
      `

      db.query(query, [barras, barras], (err: any, result: any[]) => {
        db.detach()

        if (err) {
          console.error("[v0] Erro ao verificar alteração recente:", err)
          reject(err)
        } else {
          const hasRecentUpdate = result && result.length > 0
          console.log("[v0] Verificação de alteração recente para", barras, ":", hasRecentUpdate)
          resolve(hasRecentUpdate)
        }
      })
    } catch (error) {
      console.error("[v0] Erro na verificação de alteração recente:", error)
      reject(error)
    }
  })
}
