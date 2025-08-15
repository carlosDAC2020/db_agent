from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles  
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path

from app.routers import agents_router

app = FastAPI(
    title="DB Chat",
    description="Api y chat interactivo con la base de datos.",
    version="0.1.0"
)

# La ruta base del proyecto (asumiendo que main.py está en app/)
BASE_DIR = Path(__file__).resolve().parent.parent

# 2. Montar el directorio estático
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")

# Configurar Jinja2 para que busque plantillas en 'templates'
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))

origins = [
    "http://127.0.0.1:5500",  # El origen donde se ejecuta el frontend
    "http://localhost:5500",   # A menudo es bueno incluir localhost también
    "http://localhost:8001",
    "null" # Necesario si abres el archivo HTML directamente en el navegador (origin: file://)
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # Permite los orígenes especificados en la lista
    allow_credentials=True, # Permite cookies y credenciales de autenticación
    allow_methods=["*"],    # Permite todos los métodos (GET, POST, OPTIONS, etc.)
    allow_headers=["*"],    # Permite todas las cabeceras
)

# Incluir los routers
app.include_router(agents_router.router)

@app.get("/", response_class=HTMLResponse)
async def read_root(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

# ... (el resto de tu código)
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8001, reload=True)