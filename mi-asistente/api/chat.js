// api/chat.js

// === CONFIGURACIÓN ===
// COLOCA AQUÍ TU API KEY DE OPENAI ENTRE LAS COMILLAS
const OPENAI_API_KEY = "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"; 
// ====================

export default async function handler(req, res) {
    // Solo permitimos peticiones POST por seguridad
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Método no permitido. Usa POST.' });
    }

    const { message } = req.body;

    // Validación básica
    if (!message || message.trim() === "") {
        return res.status(400).json({ reply: "Por favor, escribe lo que dijo el cliente." });
    }

    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-3.5-turbo", // Modelo rápido y económico
                messages: [
                    {
                        "role": "system", 
                        "content": "Eres un experto en cobranza y negociación telefónica. Tu objetivo es dar respuestas cortas (máximo 15 palabras), contundentes, precisas y persuasivas. PROHIBIDO: Usar las palabras 'abono', 'legal', 'demanda', 'judicial' o cualquier amenaza. Siempre busca una solución de pago inmediato o un compromiso firme. Usa un tono profesional pero que genere urgencia."
                    },
                    { "role": "user", "content": `El cliente dice: "${message}". Dame la respuesta de cierre.` }
                ],
                temperature: 0.7 // Equilibrio entre creatividad y precisión
            })
        });

        // Verificamos si la respuesta de OpenAI fue exitosa
        if (!response.ok) {
            const errorData = await response.json();
            console.error("Error de OpenAI:", errorData);
            return res.status(500).json({ reply: "Error de comunicación con la IA. Revisa tu API Key." });
        }

        const data = await response.json();
        const aiReply = data.choices[0].message.content.trim();

        // Enviamos la respuesta de la IA de vuelta a la ventana flotante
        res.status(200).json({ reply: aiReply });

    } catch (error) {
        console.error("Error en la función de chat:", error);
        res.status(500).json({ reply: "Error interno del servidor al procesar la solicitud." });
    }
}