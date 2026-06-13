#!/usr/bin/env python3
"""BountyBrain CLI - Bug bounty recon and triage from the command line."""

import argparse
import json
import os
import sys
import urllib.request
import urllib.error

API_URL = os.environ.get("BOUNTYBRAIN_API_URL", "http://localhost:8000")


def api(method: str, path: str, body: dict | None = None) -> dict | list:
    data = json.dumps(body).encode() if body else None
    req = urllib.request.Request(
        f"{API_URL}{path}",
        data=data,
        method=method,
        headers={"Content-Type": "application/json"} if data else {},
    )
    try:
        with urllib.request.urlopen(req) as resp:
            return json.loads(resp.read())
    except urllib.error.HTTPError as e:
        detail = json.loads(e.read()).get("detail", e.reason)
        print(f"Error: {detail}", file=sys.stderr)
        sys.exit(1)
    except urllib.error.URLError:
        print("Error: Cannot connect to BountyBrain API. Is the backend running?", file=sys.stderr)
        sys.exit(1)


def cmd_new(args):
    oos = [h.strip() for h in args.oos.split(",") if h.strip()] if args.oos else []
    project = api("POST", "/api/projects", {
        "name": args.name,
        "target_url": args.target,
        "out_of_scope": oos,
    })
    print(f"Created project: {project['name']}")
    print(f"  ID:     {project['id']}")
    print(f"  Target: {project['target_url']}")
    if oos:
        print(f"  OOS:    {', '.join(oos)}")


def cmd_list(args):
    projects = api("GET", "/api/projects")
    if not projects:
        print("No projects found.")
        return
    print(f"{'Name':<25} {'Target':<40} {'Status':<12} {'Created'}")
    print("-" * 100)
    for p in projects:
        print(f"{p['name']:<25} {p['target_url']:<40} {p['status']:<12} {p['created_at'][:19]}")


def cmd_run(args):
    projects = api("GET", "/api/projects")
    project = next((p for p in projects if p["name"] == args.name), None)
    if not project:
        print(f"Error: Project '{args.name}' not found.", file=sys.stderr)
        sys.exit(1)
    print(f"Starting recon pipeline for '{args.name}'...")
    result = api("POST", f"/api/recon/{project['id']}/run")
    print(f"Pipeline started: {result.get('status', 'running')}")


def cmd_analyze(args):
    projects = api("GET", "/api/projects")
    project = next((p for p in projects if p["name"] == args.name), None)
    if not project:
        print(f"Error: Project '{args.name}' not found.", file=sys.stderr)
        sys.exit(1)
    print(f"Running AI analysis for '{args.name}'...")
    result = api("POST", f"/api/analysis/{project['id']}")
    print(json.dumps(result, indent=2))


def cmd_export(args):
    projects = api("GET", "/api/projects")
    project = next((p for p in projects if p["name"] == args.name), None)
    if not project:
        print(f"Error: Project '{args.name}' not found.", file=sys.stderr)
        sys.exit(1)
    data = api("GET", f"/api/projects/{project['id']}/export")
    filename = f"{args.name}.bountybrain.json"
    with open(filename, "w") as f:
        json.dump(data, f, indent=2)
    print(f"Exported to {filename}")


def main():
    parser = argparse.ArgumentParser(
        prog="bountybrain",
        description="AI-powered bug bounty recon and triage",
    )
    subparsers = parser.add_subparsers(dest="command")

    new_parser = subparsers.add_parser("new", help="Create a new project")
    new_parser.add_argument("name", help="Project name")
    new_parser.add_argument("--target", required=True, help="Target URL")
    new_parser.add_argument("--oos", default="", help="Comma-separated out-of-scope hosts")

    subparsers.add_parser("list", help="List all projects")

    run_parser = subparsers.add_parser("run", help="Run recon pipeline")
    run_parser.add_argument("name", help="Project name")

    analyze_parser = subparsers.add_parser("analyze", help="Run AI analysis")
    analyze_parser.add_argument("name", help="Project name")

    export_parser = subparsers.add_parser("export", help="Export project")
    export_parser.add_argument("name", help="Project name")

    args = parser.parse_args()

    commands = {
        "new": cmd_new,
        "list": cmd_list,
        "run": cmd_run,
        "analyze": cmd_analyze,
        "export": cmd_export,
    }

    if not args.command:
        parser.print_help()
        sys.exit(1)

    commands[args.command](args)


if __name__ == "__main__":
    main()
