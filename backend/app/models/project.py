from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class ProjectCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    target_url: str = Field(..., min_length=1)
    out_of_scope: list[str] = Field(default_factory=list)
    notes: str = ""


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    target_url: Optional[str] = Field(None, min_length=1)
    out_of_scope: Optional[list[str]] = None
    notes: Optional[str] = None


class Project(BaseModel):
    id: str
    name: str
    target_url: str
    out_of_scope: list[str]
    status: str
    created_at: str
    updated_at: str
    notes: str


class ReconResult(BaseModel):
    id: str
    project_id: str
    stage: str
    data: list
    started_at: Optional[str] = None
    completed_at: Optional[str] = None
    status: str


class AIAnalysis(BaseModel):
    id: str
    project_id: str
    analysis_type: str
    content: dict
    created_at: str
