"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Download, ImageIcon, Layers } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function ResultadoPage() {
  const [result, setResult] = useState<any | null>(null)
  const [imageURL, setImageURL] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"original" | "mask" | "overlay">("overlay")
  const router = useRouter()

  useEffect(() => {
    const stored = sessionStorage.getItem("analysisResult")
    const preview = sessionStorage.getItem("uploadedImage")

    if (stored) setResult(JSON.parse(stored))
    if (preview) setImageURL(preview)
  }, [])

  if (!result || !imageURL) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50">
        <Card className="p-8 text-center bg-white">
          <p className="text-gray-700 mb-4">Nenhuma análise encontrada</p>
          <Button
            onClick={() => router.push("/")}
            className="bg-green-600 text-white hover:bg-green-700"
            style={{ backgroundColor: "#16a34a" }}
          >
            Voltar ao início
          </Button>
        </Card>
      </div>
    )
  }

  // Cria URLs base64
  const maskSrc = `data:image/png;base64,${result.mask_base64}`
  const overlaySrc = `data:image/png;base64,${result.overlay_base64}`

  const handleDownload = () => {
    const imgMap = {
      original: imageURL,
      mask: maskSrc,
      overlay: overlaySrc,
    }

    const link = document.createElement("a")
    link.download = `imagem_${viewMode}.png`
    link.href = imgMap[viewMode]
    link.click()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <header className="mb-8">
          <Button variant="ghost" onClick={() => router.push("/")} className="mb-4 text-black">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-black mb-2">Resultado da Análise</h1>
              <p className="text-gray-700">
                {new Date().toLocaleDateString("pt-BR")}
              </p>
            </div>

            <div className="flex gap-3">
              {/* Botão alternar visualização */}
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setViewMode(viewMode === "original" ? "overlay" : viewMode === "overlay" ? "mask" : "original")
                }
                className="text-black"
              >
                <Layers className="w-4 h-4 mr-2" />
                {viewMode === "original" && "Ver Overlay"}
                {viewMode === "overlay" && "Ver Máscara"}
                {viewMode === "mask" && "Ver Original"}
              </Button>

              {/* Download */}
              <Button
                onClick={handleDownload}
                className="bg-green-600 text-white hover:bg-green-700"
                style={{ backgroundColor: "#16a34a" }}
              >
                <Download className="w-4 h-4 mr-2" />
                Baixar
              </Button>
            </div>
          </div>
        </header>

        <Card className="p-6 bg-white mb-6">
          {/* Título da visualização */}
          <h2 className="text-2xl font-bold text-center mb-4 text-black">
            {viewMode === "original" && "Imagem Original"}
            {viewMode === "overlay" && "Imagem com Overlay"}
            {viewMode === "mask" && "Máscara da Segmentação"}
          </h2>

          <div className="flex flex-col md:flex-row items-start gap-6">

            {/* Imagem */}
            <div className="w-full md:w-3/4 bg-gray-100 flex justify-center items-center p-4 rounded-lg border">
              {viewMode === "original" && (
                <img
                  src={imageURL}
                  alt="Imagem original"
                  className="w-[512px] h-[512px] rounded-md shadow-sm"
                />
              )}
              {viewMode === "overlay" && (
                <img
                  src={overlaySrc}
                  alt="Overlay"
                  className="w-[512px] h-[512px] object-cover rounded-md shadow-sm"
                />
              )}
              {viewMode === "mask" && (
                <img
                  src={maskSrc}
                  alt="Máscara de segmentação"
                  className="w-[512px] h-[512px] object-cover rounded-md shadow-sm"
                />
              )}
            </div>


            {/* Legenda de cores */}
            <div className="w-full md:w-1/4">
              <h3 className="text-lg font-semibold mb-2 text-black">Legenda</h3>

              {/** Array com a legenda */}
              {[
                { cor: "#4a90e2", label: "0: Fundo" },
                { cor: "#e61919", label: "1: Edifícios" },
                { cor: "#b5651d", label: "2: Estradas" },
                { cor: "#4cc9f0", label: "3: Água" },
                { cor: "#2ecc71", label: "4: Floresta" },
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-3 mb-2 text-sm">
                  <span
                    className="w-6 h-6 rounded-sm border"
                    style={{ backgroundColor: item.cor }}
                  ></span>
                  <span className="text-black">{item.label}</span>
                </div>
              ))}
            </div>

          </div>
        </Card>


        {/* Estatísticas */}
        <Card className="p-6 bg-white">
          <h2 className="text-xl font-semibold text-black mb-4">Cobertura do Terreno</h2>

          <ul className="space-y-2">
            {Object.entries(result.class_stats).map(([label, value]: any, i: number) => (
              <li key={i} className="flex justify-between items-center bg-gray-50 p-3 rounded-md border">
                <span className="font-medium text-black">{label}</span>
                <span className="text-gray-700">{value} pixels</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
