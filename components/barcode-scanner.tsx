"use client"

import { useEffect, useRef, useState } from "react"
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Camera, CameraOff } from "lucide-react"

interface BarcodeScannerProps {
  onCodeScanned: (code: string) => void
}

export function BarcodeScanner({ onCodeScanned }: BarcodeScannerProps) {
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [cameras, setCameras] = useState<any[]>([])

  const lastScannedCodeRef = useRef<string | null>(null)
  const lastScanTimeRef = useRef<number>(0)
  const SCAN_COOLDOWN = 3000 // 3 seconds cooldown between same code scans

  const requestCameraPermission = async () => {
    try {
      console.log("[v0] Requesting camera permission...")
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      })
      stream.getTracks().forEach((track) => track.stop())
      setHasPermission(true)
      setError(null)
      console.log("[v0] Camera permission granted")

      // Get available cameras
      const devices = await Html5Qrcode.getCameras()
      console.log("[v0] Available cameras:", devices)
      setCameras(devices)

      if (devices.length > 0) {
        startScanner()
      } else {
        setError("Nenhuma câmera encontrada")
      }
    } catch (err) {
      console.error("[v0] Camera permission error:", err)
      setHasPermission(false)
      setError("É necessário permitir o acesso à câmera para usar o aplicativo")
    }
  }

  const startScanner = async () => {
    console.log("[v0] Starting scanner...")

    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.stop()
      } catch (e) {
        console.log("[v0] Error stopping previous scanner:", e)
      }
      html5QrCodeRef.current = null
    }

    try {
      const html5QrCode = new Html5Qrcode("qr-reader")
      html5QrCodeRef.current = html5QrCode

      const cameraId = cameras.length > 0 ? cameras[cameras.length - 1].id : { facingMode: "environment" }

      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        formatsToSupport: [
          Html5QrcodeSupportedFormats.QR_CODE,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.CODE_93,
          Html5QrcodeSupportedFormats.CODABAR,
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
        ],
      }

      await html5QrCode.start(
        cameraId,
        config,
        (decodedText) => {
          const currentTime = Date.now()
          const timeSinceLastScan = currentTime - lastScanTimeRef.current

          // If same code and within cooldown period, ignore
          if (lastScannedCodeRef.current === decodedText && timeSinceLastScan < SCAN_COOLDOWN) {
            console.log("[v0] Ignoring duplicate scan within cooldown period:", decodedText)
            return
          }

          console.log("[v0] Code scanned:", decodedText)
          lastScannedCodeRef.current = decodedText
          lastScanTimeRef.current = currentTime
          onCodeScanned(decodedText)
        },
        (error) => {
          if (!error.includes("NotFoundException") && !error.includes("No MultiFormat Readers")) {
            console.warn("[v0] Scanner error:", error)
          }
        },
      )

      setIsScanning(true)
      console.log("[v0] Scanner started successfully")
    } catch (err) {
      console.error("[v0] Error starting scanner:", err)
      setError("Erro ao iniciar o scanner: " + (err as Error).message)
      setIsScanning(false)
    }
  }

  const stopScanner = async () => {
    console.log("[v0] Stopping scanner...")
    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.stop()
        html5QrCodeRef.current = null
        setIsScanning(false)
        lastScannedCodeRef.current = null
        lastScanTimeRef.current = 0
        console.log("[v0] Scanner stopped successfully")
      } catch (e) {
        console.error("[v0] Error stopping scanner:", e)
      }
    }
  }

  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current) {
        html5QrCodeRef.current.stop().catch(console.error)
      }
    }
  }, [])

  if (hasPermission === false) {
    return (
      <Card className="p-8 text-center">
        <CameraOff className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-semibold mb-2">Permissão da Câmera Necessária</h3>
        <p className="text-muted-foreground mb-4">
          {error || "É necessário permitir o acesso à câmera para usar o aplicativo"}
        </p>
        <Button onClick={requestCameraPermission} className="w-full">
          Permitir Acesso à Câmera
        </Button>
      </Card>
    )
  }

  if (hasPermission === null) {
    return (
      <Card className="p-8 text-center">
        <Camera className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-semibold mb-2">Scanner de Códigos</h3>
        <p className="text-muted-foreground mb-4">Clique no botão abaixo para iniciar o scanner</p>
        <Button onClick={requestCameraPermission} className="w-full">
          <Camera className="w-5 h-5 mr-2" />
          Iniciar Scanner
        </Button>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">Scanner Ativo</h3>
        <p className="text-sm text-muted-foreground">Posicione o código de barras dentro da área de leitura</p>
      </div>

      <div className="relative w-full bg-black rounded-lg overflow-hidden" style={{ minHeight: "400px" }}>
        <div id="qr-reader" className="w-full h-full"></div>
      </div>

      {error && <div className="text-center text-red-500 text-sm">{error}</div>}

      <div className="flex gap-2">
        {isScanning ? (
          <Button variant="outline" onClick={stopScanner} className="flex-1 bg-transparent">
            <CameraOff className="w-4 h-4 mr-2" />
            Parar Scanner
          </Button>
        ) : (
          <Button onClick={startScanner} className="flex-1" disabled={cameras.length === 0}>
            <Camera className="w-4 h-4 mr-2" />
            Iniciar Scanner
          </Button>
        )}
      </div>
    </div>
  )
}
