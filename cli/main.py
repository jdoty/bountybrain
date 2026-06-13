#!/usr/bin/env python3
"""BountyBrain CLI - Bug bounty recon and triage from the command line."""

import argparse
import sys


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

    if not args.command:
        parser.print_help()
        sys.exit(1)

    print(f"[bountybrain] Command '{args.command}' — implementation in Phase 2+")


if __name__ == "__main__":
    main()
