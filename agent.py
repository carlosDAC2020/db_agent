import asyncio
from mcp_agent.core.fastagent import FastAgent
from pathlib import Path

CURRENT_DIR = Path(__file__).resolve().parent
PROPMTS_DIR = CURRENT_DIR / "prompts"

# Crear la instancia del agente
fast = FastAgent("LTV Agent", parse_cli_args=False)

@fast.agent(
    name="db_chat_agent",
    instruction= PROPMTS_DIR / "db_chat_agent.md",
    servers=["postgres"],
)
async def setup_agent():
    async with fast.run() as agent:
        await agent.interactive()


if __name__ == "__main__":
    asyncio.run(setup_agent())