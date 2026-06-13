export interface Project {
  id: string;
  name: string;
  target_url: string;
  out_of_scope: string[];
  status: string;
  created_at: string;
  updated_at: string;
  notes: string;
}

export interface ReconResult {
  id: string;
  project_id: string;
  stage: string;
  data: unknown[];
  started_at: string | null;
  completed_at: string | null;
  status: string;
}

export interface AIAnalysis {
  id: string;
  project_id: string;
  analysis_type: string;
  content: Record<string, unknown>;
  created_at: string;
}

export interface ProjectExport {
  version: string;
  exported_at: string;
  project: Project;
  recon_results: ReconResult[];
  ai_analyses: AIAnalysis[];
}
