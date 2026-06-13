from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse

from app.models.project import ProjectCreate, ProjectUpdate
from app.services.project_service import (
    create_project,
    list_projects,
    get_project,
    update_project,
    delete_project,
    export_project,
    import_project,
)

router = APIRouter(prefix="/api/projects", tags=["projects"])


@router.post("", status_code=201)
async def create(data: ProjectCreate):
    project = await create_project(data)
    return project


@router.get("")
async def list_all():
    return await list_projects()


@router.get("/{project_id}")
async def get_one(project_id: str):
    project = await get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.patch("/{project_id}")
async def update(project_id: str, data: ProjectUpdate):
    project = await update_project(project_id, data)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.delete("/{project_id}")
async def delete(project_id: str):
    deleted = await delete_project(project_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"deleted": True}


@router.get("/{project_id}/export")
async def export(project_id: str):
    data = await export_project(project_id)
    if not data:
        raise HTTPException(status_code=404, detail="Project not found")
    return JSONResponse(content=data)


@router.post("/import")
async def import_proj(data: dict):
    project = await import_project(data)
    return project
