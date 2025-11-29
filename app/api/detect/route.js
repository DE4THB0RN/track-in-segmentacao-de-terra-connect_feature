import { NextResponse } from "next/server"

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
    }

    // Enviar para FastAPI como FormData novamente
    const backendForm = new FormData();
    backendForm.append("file", file, file.name);

    const response = await fetch("http://127.0.0.1:8000/api/generateImageMask", {
      method: "POST",
      body: backendForm,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Erro da API do backend:", errorText);
      return NextResponse.json({ error: errorText }, { status: response.status });
    }

    const result = await response.json();
    return NextResponse.json(result);

  } catch (error) {
    console.error("Erro no route /api/detect:", error);
    return NextResponse.json({ error: "Erro interno no servidor." }, { status: 500 });
  }
}
