from pydantic import BaseModel
from typing import Literal
from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
import os
import psycopg
from dotenv import load_dotenv
import jwt
from jwt import PyJWKClient

load_dotenv()
SUPABASE_URL = os.getenv("SUPABASE_URL")

if not SUPABASE_URL:
    raise RuntimeError("SUPABASE_URL is missing from backend/.env")

SUPABASE_ISSUER = f"{SUPABASE_URL}/auth/v1"

JWKS_URL = f"{SUPABASE_URL}/auth/v1/.well-known/jwks.json"

jwks_client = PyJWKClient(JWKS_URL)
def verify_supabase_token(token: str):
    try:
        signing_key = jwks_client.get_signing_key_from_jwt(token)

        payload = jwt.decode(
            token,
            signing_key.key,
            algorithms=["ES256"],
            issuer=SUPABASE_ISSUER,
            audience="authenticated",
            options={"require": ["exp", "sub", "iss", "aud"]}
        )

        return payload

    except jwt.PyJWTError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired authentication token."
        )

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Could not verify authentication token."
        )
def get_current_user(authorization: str | None = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Authentication token is missing."
        )

    token = authorization.split(" ", 1)[1]
    payload = verify_supabase_token(token)

    user_id = payload.get("sub")

    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="User ID is missing from authentication token."
        )

    return user_id

def get_user_role(user_id: str):
    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT role
                    FROM user_profiles
                    WHERE supabase_user_id = %s;
                    """,
                    (user_id,),
                )
                row = cursor.fetchone()

        if row is None:
            raise HTTPException(status_code=403, detail="User profile not found.")

        return row[0]

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail="Could not verify user role.")


def require_role(user_id: str, allowed_roles: list):
    role = get_user_role(user_id)

    if role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to perform this action."
        )

    return role

def log_complaint_activity(
    cursor,
    complaint_id: int,
    actor_user_id: str,
    action: str,
    details: str
):
    cursor.execute(
        """
        INSERT INTO complaint_activity (
            complaint_id,
            actor_user_id,
            action,
            details
        )
        VALUES (%s, %s, %s, %s);
        """,
        (complaint_id, actor_user_id, action, details)
    )

app = FastAPI(
    title="HostelFix AI",
    description="AI-powered hostel complaint management system",
    version="1.0.0"
)

@app.get("/me")
def get_my_profile(user_id: str = Depends(get_current_user)):
    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:

                # Create a student profile if this is the user's first login.
                cursor.execute(
                    """
                    INSERT INTO user_profiles (supabase_user_id, role)
                    VALUES (%s, 'student')
                    ON CONFLICT (supabase_user_id) DO NOTHING;
                    """,
                    (user_id,),
                )

                # Retrieve the user's assigned role.
                cursor.execute(
                    """
                    SELECT supabase_user_id, full_name, role, created_at
                    FROM user_profiles
                    WHERE supabase_user_id = %s;
                    """,
                    (user_id,),
                )

                row = cursor.fetchone()

        return {
            "user_id": str(row[0]),
            "full_name": row[1],
            "role": row[2],
            "created_at": row[3].isoformat(),
        }

    except Exception as e:
        print("GET /me PROFILE ERROR:", repr(e))
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve user profile."
        )


class ProfileUpdate(BaseModel):
    full_name: str
@app.put("/me")
def update_my_profile(
    profile: ProfileUpdate,
    user_id: str = Depends(get_current_user)
):
    full_name = profile.full_name.strip()

    if not full_name:
        raise HTTPException(
            status_code=400,
            detail="Full name cannot be empty."
        )

    if len(full_name) > 100:
        raise HTTPException(
            status_code=400,
            detail="Full name cannot exceed 100 characters."
        )

    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    """
                    UPDATE user_profiles
                    SET full_name = %s
                    WHERE supabase_user_id = %s
                    RETURNING supabase_user_id, full_name, role, created_at;
                    """,
                    (full_name, user_id)
                )

                row = cursor.fetchone()

                if row is None:
                    raise HTTPException(
                        status_code=404,
                        detail="User profile not found."
                    )

        return {
            "message": "Profile updated successfully.",
            "user_id": str(row[0]),
            "full_name": row[1],
            "role": row[2],
            "created_at": row[3].isoformat()
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not update your profile."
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

class ComplaintUpdate(BaseModel):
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

class ComplaintAssignment(BaseModel):
    staff_user_id: str


class StatusUpdate(BaseModel):
    status: Literal["Open", "In Progress", "Resolved"]


# Allow requests from our React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "https://hostel-fix-ai.vercel.app",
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
def create_complaint(
    complaint: ComplaintCreate,
    user_id: str = Depends(get_current_user),
):
    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    """
                    INSERT INTO complaints (
                        user_id,
                        title,
                        category,
                        location,
                        priority,
                        description
                    )
                    VALUES (%s, %s, %s, %s, %s, %s)
                    RETURNING id, title, category, location,
                              priority, description, status, created_at;
                    """,
                    (
                        user_id,
                        complaint.title,
                        complaint.category,
                        complaint.location,
                        complaint.priority,
                        complaint.description,
                    ),
                )

                row = cursor.fetchone()
                log_complaint_activity(
                cursor,
                row[0],
                user_id,
                "Submitted",
                "Complaint submitted by student."
                )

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
def get_complaints(user_id: str = Depends(get_current_user)):
    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT
                        c.id,
                        c.title,
                        c.category,
                        c.location,
                        c.priority,
                        c.description,
                        c.status,
                        c.created_at,
                        c.assigned_to,
                        p.full_name
                    FROM complaints c
                    LEFT JOIN user_profiles p
                        ON c.assigned_to = p.supabase_user_id
                    WHERE c.user_id = %s
                    ORDER BY c.created_at DESC;
                    """,
                    (user_id,)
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
                "assigned_to": str(row[8]) if row[8] else None,
                "assigned_staff": row[9],
            })

        return {
            "complaints": complaints,
            "total": len(complaints),
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve complaints from the database."
        )

@app.get("/management/complaints")
def get_management_complaints(
    user_id: str = Depends(get_current_user)
):
    role = require_role(user_id, ["warden", "staff"])

    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:

                if role == "warden":
                    cursor.execute(
                        """
                        SELECT
                            c.id, c.user_id, c.title, c.category,
                            c.location, c.priority, c.description,
                            c.status, c.created_at, c.assigned_to,
                            p.full_name
                        FROM complaints c
                        LEFT JOIN user_profiles p
                        ON c.assigned_to = p.supabase_user_id
                        ORDER BY c.created_at DESC;
                        """
                    )

                else:
                    cursor.execute(
                        """
                        SELECT
                            c.id, c.user_id, c.title, c.category,
                            c.location, c.priority, c.description,
                            c.status, c.created_at, c.assigned_to,
                            p.full_name
                        FROM complaints c
                        LEFT JOIN user_profiles p
                        ON c.assigned_to = p.supabase_user_id
                        WHERE c.assigned_to = %s
                        ORDER BY c.created_at DESC;
                        """,
                        (user_id,)
                    )

                rows = cursor.fetchall()

        return {
            "complaints": [
                {
                    "id": r[0],
                    "student_id": str(r[1]),
                    "title": r[2],
                    "category": r[3],
                    "location": r[4],
                    "priority": r[5],
                    "description": r[6],
                    "status": r[7],
                    "created_at": r[8].isoformat(),
                    "assigned_to": str(r[9]) if r[9] else None,
                    "assigned_staff": r[10],
                }
                for r in rows
            ]
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve management complaints."
        )

@app.put("/complaints/{complaint_id}/assign")
def assign_complaint(
    complaint_id: int,
    assignment: ComplaintAssignment,
    user_id: str = Depends(get_current_user)
):
    require_role(user_id, ["warden"])

    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:

                cursor.execute(
                    """
                    SELECT role
                    FROM user_profiles
                    WHERE supabase_user_id = %s;
                    """,
                    (assignment.staff_user_id,)
                )

                staff = cursor.fetchone()

                if staff is None or staff[0] != "staff":
                    raise HTTPException(
                        status_code=400,
                        detail="Selected user is not a maintenance staff member."
                    )

                cursor.execute(
                    """
                    UPDATE complaints
                    SET assigned_to = %s,
                        assigned_at = CURRENT_TIMESTAMP
                    WHERE id = %s
                    RETURNING id;
                    """,
                    (assignment.staff_user_id, complaint_id)
                )

                result = cursor.fetchone()

                if result is None:
                    raise HTTPException(
                        status_code=404,
                        detail="Complaint not found."
                    )
                log_complaint_activity(
                cursor,
                complaint_id,
                user_id,
                "Assigned",
                f"Complaint assigned to maintenance staff: {assignment.staff_user_id}"
                )

        return {"message": "Complaint assigned successfully."}

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not assign complaint."
        )

@app.put("/complaints/{complaint_id}")
def update_complaint(
    complaint_id: int,
    complaint: ComplaintUpdate,
    user_id: str = Depends(get_current_user),
):
    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:

                cursor.execute(
                    """
                    UPDATE complaints
                    SET
                        title = %s,
                        category = %s,
                        location = %s,
                        priority = %s,
                        description = %s
                    WHERE id = %s AND user_id = %s
                    RETURNING
                        id, title, category, location,
                        priority, description, status, created_at;
                    """,
                    (
                        complaint.title,
                        complaint.category,
                        complaint.location,
                        complaint.priority,
                        complaint.description,
                        complaint_id,
                        user_id,
                    ),
                )

                row = cursor.fetchone()

                if row is None:
                    raise HTTPException(
                        status_code=404,
                        detail="Complaint not found or you are not authorized to edit it.",
                    )
                log_complaint_activity(
                cursor,
                complaint_id,
                user_id,
                "Edited",
                "Complaint details updated."
                )

        return {
            "message": "Complaint updated successfully.",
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
            detail="Could not update complaint.",
        )

@app.patch("/complaints/{complaint_id}/status")
def update_complaint_status(
    complaint_id: int,
    update: StatusUpdate,
    user_id: str = Depends(get_current_user)
):
    role = require_role(user_id, ["warden", "staff"])

    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:

                if role == "warden":
                    cursor.execute(
                        """
                        UPDATE complaints
                        SET status = %s
                        WHERE id = %s
                        RETURNING id, status;
                        """,
                        (update.status, complaint_id)
                    )

                else:
                    cursor.execute(
                        """
                        UPDATE complaints
                        SET status = %s
                        WHERE id = %s AND assigned_to = %s
                        RETURNING id, status;
                        """,
                        (update.status, complaint_id, user_id)
                    )

                row = cursor.fetchone()
                if row is None:
                    raise HTTPException(
                        status_code=404,
                        detail="Complaint not found or not assigned to you."
                )

                log_complaint_activity(
                    cursor,
                    complaint_id,
                    user_id,
                    "Status Updated",
                    f"Complaint status changed to {update.status}."
                )

        return {
            "message": "Complaint status updated successfully.",
            "id": row[0],
            "status": row[1]
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not update complaint status."
        )
@app.delete("/complaints/{complaint_id}")
def delete_complaint(
    complaint_id: int,
    user_id: str = Depends(get_current_user),
):
    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:

                cursor.execute(
                    """
                    DELETE FROM complaints
                    WHERE id = %s AND user_id = %s
                    AND status = 'Open'
                    RETURNING id;
                    """,
                    (complaint_id, user_id),
                )

                row = cursor.fetchone()

                if row is None:
                    raise HTTPException(
                        status_code=404,
                        detail="Complaint not found or you are not authorized to delete it."
                    )

        return {
            "message": "Complaint deleted successfully.",
            "deleted_complaint_id": row[0],
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not delete complaint."
        )

@app.get("/management/staff")
def get_management_staff(
    user_id: str = Depends(get_current_user)
):
    require_role(user_id, ["warden"])

    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT supabase_user_id, full_name
                    FROM user_profiles
                    WHERE role = 'staff'
                    ORDER BY full_name;
                    """
                )

                rows = cursor.fetchall()

        return {
            "staff": [
                {
                    "id": str(row[0]),
                    "full_name": row[1] or "Maintenance Staff",
                }
                for row in rows
            ]
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve staff members."
        )

@app.get("/complaints/{complaint_id}/activity")
def get_complaint_activity(
    complaint_id: int,
    user_id: str = Depends(get_current_user)
):
    database_url = os.getenv("DATABASE_URL")

    try:
        with psycopg.connect(database_url, connect_timeout=10) as conn:
            with conn.cursor() as cursor:

                cursor.execute(
                    """
                    SELECT user_id, assigned_to
                    FROM complaints
                    WHERE id = %s;
                    """,
                    (complaint_id,)
                )

                complaint = cursor.fetchone()

                if complaint is None:
                    raise HTTPException(
                        status_code=404,
                        detail="Complaint not found."
                    )

                owner_id, assigned_to = complaint
                role = get_user_role(user_id)

                if (
                    str(owner_id) != user_id
                    and role != "warden"
                    and not (
                        role == "staff"
                        and str(assigned_to) == user_id
                    )
                ):
                    raise HTTPException(
                        status_code=403,
                        detail="You cannot view this complaint history."
                    )

                cursor.execute(
                    """
                    SELECT
                        a.id,
                        a.action,
                        a.details,
                        a.created_at,
                        p.full_name,
                        p.role
                    FROM complaint_activity a
                    LEFT JOIN user_profiles p
                        ON a.actor_user_id = p.supabase_user_id
                    WHERE a.complaint_id = %s
                    ORDER BY a.created_at DESC;
                    """,
                    (complaint_id,)
                )

                rows = cursor.fetchall()

        return {
            "activities": [
                {
                    "id": row[0],
                    "action": row[1],
                    "details": row[2],
                    "created_at": row[3].isoformat(),
                    "actor_name": row[4] or "User",
                    "actor_role": row[5]
                }
                for row in rows
            ]
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve complaint activity."
        )