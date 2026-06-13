import json
import uuid
from datetime import datetime, timezone

from app.database import get_db
from app.models.project import ProjectCreate, ProjectUpdate, Project


async def create_project(data: ProjectCreate) -> Project:
    db = await get_db()
    try:
        project_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc).isoformat()
        await db.execute(
            "INSERT INTO projects (id, name, target_url, out_of_scope, status, created_at, updated_at, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (project_id, data.name, data.target_url, json.dumps(data.out_of_scope), "created", now, now, data.notes),
        )
        await db.commit()
        return Project(
            id=project_id,
            name=data.name,
            target_url=data.target_url,
            out_of_scope=data.out_of_scope,
            status="created",
            created_at=now,
            updated_at=now,
            notes=data.notes,
        )
    finally:
        await db.close()


async def list_projects() -> list[Project]:
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM projects ORDER BY updated_at DESC")
        rows = await cursor.fetchall()
        return [_row_to_project(row) for row in rows]
    finally:
        await db.close()


async def get_project(project_id: str) -> Project | None:
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM projects WHERE id = ?", (project_id,))
        row = await cursor.fetchone()
        return _row_to_project(row) if row else None
    finally:
        await db.close()


async def get_project_by_name(name: str) -> Project | None:
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM projects WHERE name = ?", (name,))
        row = await cursor.fetchone()
        return _row_to_project(row) if row else None
    finally:
        await db.close()


async def update_project(project_id: str, data: ProjectUpdate) -> Project | None:
    db = await get_db()
    try:
        existing = await get_project(project_id)
        if not existing:
            return None
        updates = {}
        if data.name is not None:
            updates["name"] = data.name
        if data.target_url is not None:
            updates["target_url"] = data.target_url
        if data.out_of_scope is not None:
            updates["out_of_scope"] = json.dumps(data.out_of_scope)
        if data.notes is not None:
            updates["notes"] = data.notes
        if not updates:
            return existing
        updates["updated_at"] = datetime.now(timezone.utc).isoformat()
        set_clause = ", ".join(f"{k} = ?" for k in updates)
        values = list(updates.values()) + [project_id]
        await db.execute(f"UPDATE projects SET {set_clause} WHERE id = ?", values)
        await db.commit()
        return await get_project(project_id)
    finally:
        await db.close()


async def delete_project(project_id: str) -> bool:
    db = await get_db()
    try:
        cursor = await db.execute("DELETE FROM projects WHERE id = ?", (project_id,))
        await db.commit()
        return cursor.rowcount > 0
    finally:
        await db.close()


async def export_project(project_id: str) -> dict | None:
    db = await get_db()
    try:
        project = await get_project(project_id)
        if not project:
            return None
        cursor = await db.execute(
            "SELECT * FROM recon_results WHERE project_id = ? ORDER BY started_at", (project_id,)
        )
        recon_rows = await cursor.fetchall()
        cursor = await db.execute(
            "SELECT * FROM ai_analyses WHERE project_id = ? ORDER BY created_at", (project_id,)
        )
        analysis_rows = await cursor.fetchall()
        return {
            "version": "1.0",
            "exported_at": datetime.now(timezone.utc).isoformat(),
            "project": project.model_dump(),
            "recon_results": [dict(row) for row in recon_rows],
            "ai_analyses": [dict(row) for row in analysis_rows],
        }
    finally:
        await db.close()


async def import_project(data: dict) -> Project:
    project_data = data["project"]
    project = await create_project(ProjectCreate(
        name=project_data["name"],
        target_url=project_data["target_url"],
        out_of_scope=project_data.get("out_of_scope", []),
        notes=project_data.get("notes", ""),
    ))
    db = await get_db()
    try:
        for recon in data.get("recon_results", []):
            await db.execute(
                "INSERT INTO recon_results (id, project_id, stage, data, started_at, completed_at, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (str(uuid.uuid4()), project.id, recon["stage"], recon.get("data", "[]"), recon.get("started_at"), recon.get("completed_at"), recon.get("status", "completed")),
            )
        for analysis in data.get("ai_analyses", []):
            await db.execute(
                "INSERT INTO ai_analyses (id, project_id, analysis_type, content, created_at) VALUES (?, ?, ?, ?, ?)",
                (str(uuid.uuid4()), project.id, analysis["analysis_type"], analysis.get("content", "{}"), analysis.get("created_at", datetime.now(timezone.utc).isoformat())),
            )
        await db.commit()
    finally:
        await db.close()
    return project


def _row_to_project(row) -> Project:
    return Project(
        id=row["id"],
        name=row["name"],
        target_url=row["target_url"],
        out_of_scope=json.loads(row["out_of_scope"]),
        status=row["status"],
        created_at=row["created_at"],
        updated_at=row["updated_at"],
        notes=row["notes"],
    )
