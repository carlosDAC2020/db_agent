import asyncio
from mcp_agent.core.fastagent import FastAgent
from pathlib import Path

CURRENT_DIR = Path(__file__).resolve().parent
PROPMTS_DIR = CURRENT_DIR / "prompts"

# Crear la instancia del agente
LTV_agent = FastAgent("LTV Agent", parse_cli_args=False)

@LTV_agent.agent(
    name="db_chat_agent",
    instruction= PROPMTS_DIR / "db_chat_agent.md",
    servers=["postgres"],
)
async def setup_agent():
    pass