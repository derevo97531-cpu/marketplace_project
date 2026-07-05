import uvicorn
from fastapi import FastAPI
from api.auth.views import router as auth_router
from fastapi.middleware.cors import CORSMiddleware
from api.profiles.views import router as profile
from api.products.views import router as product
from api.deferred.views import router as deferred

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:63342",  # ← Добавь!
        "http://127.0.0.1:63342",  # ← Добавь!
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)
app.include_router(profile)
app.include_router(product)
app.include_router(deferred)

@app.get("/")
async def main_page():
    return "Welcome"

if __name__ == "__main__":
    uvicorn.run("main:app", reload=True)
