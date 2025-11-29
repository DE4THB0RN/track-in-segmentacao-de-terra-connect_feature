"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { Upload, ImageIcon, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { processImage } from "@/lib/mockDatabase"

export default function UploadPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleProcess = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    try {
      // Guarda imagem original (preview base64) para a tela de resultado
      sessionStorage.setItem("uploadedImage", preview!);

      const formData = new FormData();
      formData.append("file", selectedFile);

      const res = await fetch("/api/detect", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Erro: ${res.statusText}`);
      }

      const result = await res.json();

      // Salva o JSON retornado pelo backend
      sessionStorage.setItem("analysisResult", JSON.stringify(result));

      router.push("/resultado");

    } catch (error) {
      console.error("Erro ao processar imagem:", error);
      alert("Falha ao analisar a imagem. Verifique o console para mais detalhes.");
    } finally {
      setIsProcessing(false);
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
              <ImageIcon className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-black text-balance">TrackIn</h1>
          </div>
          <p className="text-gray-700 text-lg leading-relaxed">
            Análise inteligente de terras agrícolas com imagens de drones
          </p>
        </header>

        {/* Upload Area */}
        <Card className="p-8 border-2 border-dashed border-gray-300 hover:border-primary transition-colors bg-white">
          {!preview ? (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              className="cursor-pointer"
            >
              <div className="flex flex-col items-center justify-center py-12">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                  <Upload className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-black">Carregar imagem aérea</h3>
                <p className="text-gray-700 text-center leading-relaxed mb-4">
                  Arraste e solte uma imagem ou clique para selecionar
                </p>
                <p className="text-sm text-gray-600">Formatos suportados: JPG, PNG, TIFF</p>
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="relative rounded-lg overflow-hidden bg-muted">
                <img
                  src={preview || "/placeholder.svg"}
                  alt="Preview"
                  className="w-full h-auto max-h-96 object-contain"
                />
              </div>
              <div className="flex gap-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedFile(null)
                    setPreview(null)
                  }}
                  className="flex-1 text-black"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleProcess}
                  disabled={isProcessing}
                  className="flex-1 bg-green-600 text-white hover:bg-green-700"
                  style={{ backgroundColor: "#16a34a", color: "#ffffff" }}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    "Analisar Imagem"
                  )}
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Info Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <Card className="p-6 bg-white">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">🌱</span>
            </div>
            <h3 className="font-semibold mb-2 text-black">Vegetação</h3>
            <p className="text-sm text-gray-700 leading-relaxed">Identifica áreas com cobertura vegetal e cultivos</p>
          </Card>
          <Card className="p-6 bg-white">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">🏞️</span>
            </div>
            <h3 className="font-semibold mb-2 text-black">Solo</h3>
            <p className="text-sm text-gray-700 leading-relaxed">Mapeia áreas de solo exposto e terrenos</p>
          </Card>
          <Card className="p-6 bg-white">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">💧</span>
            </div>
            <h3 className="font-semibold mb-2 text-black">Água</h3>
            <p className="text-sm text-gray-700 leading-relaxed">Detecta corpos d'água e áreas irrigadas</p>
          </Card>
        </div>
      </div>
    </div>
  )
}
