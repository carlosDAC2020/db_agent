from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.agents.agent import LTV_agent
import logging

import re
import json

# Configurar un logger básico
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/agent",
    tags=["agent"]
)

# 1. Definir un modelo Pydantic para validar el cuerpo de la petición
#    Esto asegura que el cliente siempre envíe un JSON con la clave "text".
class PromptRequest(BaseModel):
    text: str

# 2. Reemplazar la ruta WebSocket con una ruta HTTP POST normal
@router.post("/")
async def http_chat_endpoint(prompt: PromptRequest):
    """
    Recibe un prompt de texto y devuelve la respuesta completa del agente.
    """
    logger.info(f"Recibido prompt: {prompt.text}")

    if not prompt.text:
        # Aunque Pydantic ya valida que el campo exista, es una buena práctica
        # verificar que no esté vacío.
        raise HTTPException(status_code=400, detail="El texto del prompt no puede estar vacío.")

    try:
        # 3. Ejecutar el agente para obtener un resultado directo
        #    En lugar de usar callbacks para streaming, esperamos la respuesta final.
        async with LTV_agent.run() as agent:
            # Asumimos que el método .send() puede devolver el resultado final
            # si no se le proporcionan callbacks.
            result = await agent.db_chat_agent.send(prompt.text)
        print("pre procesado-----------------------------------")
        print(result)
        print("-----------------------------------")
        logger.info(f"Procesamiento del prompt '{prompt.text}' finalizado.")
        patron = re.compile(r"```response\s*(\{.*?\})\s*```", re.DOTALL)
        coincidencia = patron.search(result)
        if coincidencia:
            result = coincidencia.group(1)
            print("respuesta generada")
        else:
            print("respuesta no generada")
            raise ValueError("El LLM no genera la estructura de respuesta adecuada")
        print("post procesado-----------------------------------")
        print(result)
        print("-----------------------------------")
        # 4. Devolver el resultado en una respuesta JSON estándar
        return {"response": result}

    except Exception as e:
        logger.error(f"Error procesando la petición: {e}", exc_info=True)
        # En caso de un error en el servidor, devolvemos un código de estado 500.
        raise HTTPException(status_code=500, detail=f"Ocurrió un error interno: {e}")