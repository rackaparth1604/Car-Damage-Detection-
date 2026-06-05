import asyncio
from typing import List
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, HttpUrl

app = FastAPI(
    title="Car Damage Detection AI Service",
    description="Microservice to detect vehicle body damage from multi-angle images.",
    version="1.0.0",
)

# Enable CORS for the Node.js backend & Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify ["http://localhost:5000", "http://localhost:5173"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic request schema
class PredictRequest(BaseModel):
    images: List[HttpUrl] = Field(
        ..., 
        min_items=4, 
        max_items=4, 
        description="Exactly four image URLs (Front, Rear, Left, Right) to scan."
    )

# Pydantic response schemas
class BoundingBox(BaseModel):
    xMin: float = Field(..., description="Minimum X coordinate of the box (0.0 to 1.0)")
    yMin: float = Field(..., description="Minimum Y coordinate of the box (0.0 to 1.0)")
    xMax: float = Field(..., description="Maximum X coordinate of the box (0.0 to 1.0)")
    yMax: float = Field(..., description="Maximum Y coordinate of the box (0.0 to 1.0)")

class DamageObject(BaseModel):
    part: str = Field(..., example="front_bumper", description="The segment of the vehicle that is damaged.")
    damageType: str = Field(..., example="scratch", description="The type of damage (e.g., scratch, dent, crack).")
    severity: str = Field(..., example="medium", description="The severity level (low, medium, or high).")
    boundingBox: BoundingBox = Field(..., description="Normalised bounding box dimensions.")

class PredictResponse(BaseModel):
    success: bool = Field(..., description="Indicates if inference execution was successful.")
    damagesDetected: List[DamageObject] = Field(default=[], description="Collection of detected damages.")

@app.post("/predict-damage", response_model=PredictResponse, status_code=200)
async def predict_damage(payload: PredictRequest):
    """
    Scan images and predict car damages.
    Simulates a 3-second model load/inference execution delay.
    """
    try:
        # Simulate 3-second machine learning inference delay
        await asyncio.sleep(3)

        # Mock predictions representing detections across the 4 vehicle views
        mock_damages = [
            DamageObject(
                part="front_bumper",
                damageType="scratch",
                severity="medium",
                boundingBox=BoundingBox(xMin=0.15, yMin=0.45, xMax=0.38, yMax=0.62)
            ),
            DamageObject(
                part="left_fender",
                damageType="dent",
                severity="high",
                boundingBox=BoundingBox(xMin=0.55, yMin=0.30, xMax=0.72, yMax=0.55)
            )
        ]

        return PredictResponse(
            success=True,
            damagesDetected=mock_damages
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference process error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
