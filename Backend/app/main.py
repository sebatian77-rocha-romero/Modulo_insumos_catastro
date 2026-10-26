from fastapi import FastAPI

app = FastAPI(title="SICIC Insumos")

@app.get("/api/salud")
def salud():
    return {"estado": "ok"}