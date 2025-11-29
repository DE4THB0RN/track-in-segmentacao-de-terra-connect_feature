export interface AnalysisData {
  id: number
  area: string
  vegetacao: number
  solo: number
  agua: number
  dataAnalise: string
  imagemSegmentada: string
  imagemOriginal: string
}

export const mockDatabase = {
  analises: [
    {
      id: 1,
      area: "Fazenda Santa Luzia",
      vegetacao: 63.5,
      solo: 28.4,
      agua: 8.1,
      dataAnalise: "2025-10-16",
      imagemSegmentada: "/segmented-agricultural-land-with-color-coded-veget.jpg",
      imagemOriginal: "/aerial-drone-view-of-farmland-with-crops-and-field.jpg",
    },
    {
      id: 2,
      area: "Sítio Vale Verde",
      vegetacao: 71.2,
      solo: 22.8,
      agua: 6.0,
      dataAnalise: "2025-10-15",
      imagemSegmentada: "/segmented-agricultural-land-analysis.jpg",
      imagemOriginal: "/drone-aerial-view-of-green-farmland.jpg",
    },
  ],
}

// Simula uma chamada de API
export async function processImage(file: File): Promise<AnalysisData> {
  // Simula delay de processamento
  await new Promise((resolve) => setTimeout(resolve, 3000))

  // Retorna dados mockados
  return {
    id: Date.now(),
    area: "Nova Análise",
    vegetacao: Math.random() * 30 + 50, // 50-80%
    solo: Math.random() * 20 + 15, // 15-35%
    agua: Math.random() * 10 + 2, // 2-12%
    dataAnalise: new Date().toISOString().split("T")[0],
    imagemSegmentada: "/segmented-agricultural-land-with-color-coded-regio.jpg",
    imagemOriginal: URL.createObjectURL(file),
  }
}

export async function getAnalysis(id: number): Promise<AnalysisData | null> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  return mockDatabase.analises.find((a) => a.id === id) || null
}
