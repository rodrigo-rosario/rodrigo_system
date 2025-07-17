import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    console.log('Iniciando consulta Lemit')
    
    const { cpfCnpj } = await req.json()

    if (!cpfCnpj) {
      return new Response(
        JSON.stringify({ error: 'CPF/CNPJ é obrigatório' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Pegar a API key dos secrets do Supabase
    const apiKey = Deno.env.get('LEMIT_API_KEY')
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'API Key da Lemit não configurada' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Normalizar CPF/CNPJ
    const normalizedInput = cpfCnpj.replace(/\D/g, '')
    
    // Determinar qual endpoint usar baseado no tamanho do documento
    const isIndividual = normalizedInput.length === 11 // CPF
    const endpoint = isIndividual 
      ? `https://api.lemit.com.br/api/v1/consulta/pessoa/${normalizedInput}`
      : `https://api.lemit.com.br/api/v1/consulta/empresa/${normalizedInput}`

    console.log(`Consultando endpoint: ${endpoint}`)

    // Fazer a consulta na API Lemit
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    })

    const responseText = await response.text()
    console.log(`Response status: ${response.status}`)
    console.log(`Response text: ${responseText}`)

    if (!response.ok) {
      if (response.status === 404) {
        return new Response(
          JSON.stringify({ 
            error: 'CPF/CNPJ não encontrado na base da Lemit',
            status: 404 
          }),
          { 
            status: 404, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
      }
      
      return new Response(
        JSON.stringify({ 
          error: `Erro na API Lemit: ${response.status} - ${response.statusText}`,
          details: responseText
        }),
        { 
          status: response.status, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    let apiData
    try {
      apiData = JSON.parse(responseText)
    } catch (e) {
      return new Response(
        JSON.stringify({ 
          error: 'Resposta inválida da API Lemit',
          details: responseText
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Retornar os dados da API
    return new Response(
      JSON.stringify({
        success: true,
        data: apiData,
        tipo: isIndividual ? "Pessoa Física" : "Pessoa Jurídica"
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Erro na função:', error)
    
    return new Response(
      JSON.stringify({ 
        error: 'Erro interno do servidor',
        details: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})