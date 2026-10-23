from pydantic import BaseModel
from typing import Literal
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import os
import psycopg
from dotenv import load_dotenv

load_dotenv()
app = FastAPI(
    title="HostelFix AI",
    description="AI-powered hostel complaint management system",
    version="1.0.0"
)
class ComplaintCreate(BaseModel):
    title: str
    category: Literal[
        "Electrical",
        "Plumbing",
        "Furniture",
        "Cleaning",
        "Internet",
        "Other"
    ]
    location: str
    priority: Literal["Low", "Medium", "High"]
    description: str

# Allow requests from our React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to HostelFix AI!",
        "status": "Backend is running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
@app.post("/complaints")
def create_complaint(complaint: ComplaintCreate):
    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    """
                    INSERT INTO complaints (
                        title,
                        category,
                        location,
                        priority,
                        description
                    )
                    VALUES (%s, %s, %s, %s, %s)
                    RETURNING id, title, category, location,
                              priority, description, status, created_at;
                    """,
                    (
                        complaint.title,
                        complaint.category,
                        complaint.location,
                        complaint.priority,
                        complaint.description,
                    ),
                )

                row = cursor.fetchone()

        return {
            "message": "Complaint saved successfully",
            "complaint": {
                "id": row[0],
                "title": row[1],
                "category": row[2],
                "location": row[3],
                "priority": row[4],
                "description": row[5],
                "status": row[6],
                "created_at": row[7].isoformat(),
            },
        }

    except Exception:
        from fastapi import HTTPException

        raise HTTPException(
            status_code=500,
            detail="Could not save complaint to the database.",
        )
@app.get("/db-health")
def database_health_check():
    database_url = os.getenv("DATABASE_URL")

    if not database_url:
        return {
            "status": "error",
            "message": "DATABASE_URL is not configured"
        }

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:
                cursor.execute("SELECT 1")
                result = cursor.fetchone()

        return {
            "status": "connected",
            "database": "Neon PostgreSQL",
            "test_result": result[0]
        }

    except Exception:
        return {
            "status": "error",
            "message": "Database connection failed. Check your backend configuration."
        }

@app.get("/complaints")
def get_complaints():
    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT
                        id,
                        title,
                        category,
                        location,
                        priority,
                        description,
                        status,
                        created_at
                    FROM complaints
                    ORDER BY created_at DESC;
                    """
                )

                rows = cursor.fetchall()

        complaints = []

        for row in rows:
            complaints.append({
                "id": row[0],
                "title": row[1],
                "category": row[2],
                "location": row[3],
                "priority": row[4],
                "description": row[5],
                "status": row[6],
                "created_at": row[7].isoformat(),
            })

        return {
            "complaints": complaints,
            "total": len(complaints),
        }

    except Exception:
        from fastapi import HTTPException

        raise HTTPException(
            status_code=500,
            detail="Could not retrieve complaints from the database.",
        )

@app.patch("/complaints/{complaint_id}/status")
def update_complaint_status(
    complaint_id: int,
    status: str
):

    allowed_statuses = ["Open", "In Progress", "Resolved"]

    if status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid status. Choose Open, In Progress, or Resolved."
        )

    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    """
                    UPDATE complaints
                    SET status = %s
                    WHERE id = %s
                    RETURNING id, title, category, location,
                            priority, description, status, created_at;
                    """,
                    (status, complaint_id),
                )

                row = cursor.fetchone()

                if row is None:
                    raise HTTPException(
                        tatus_code=404,
                        detail="Complaint not found."
                    )

            return {
                "message": "Complaint status updated successfully.",
                "complaint": {
                    "id": row[0],
                    "title": row[1],
                    "category": row[2],
                    "location": row[3],
                    "priority": row[4],
                    "description": row[5],
                    "status": row[6],
                    "created_at": row[7].isoformat(),
                },
            }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not update complaint status."
        )
