# Build Assets

This directory follows the standardized repository layout:

- `build-server.sh`: entry point for GitHub Actions to build and collect artifacts.
- `artifacts/`: stores generated files such as Docker images, configuration bundles, and static assets.

Update `build-server.sh` with the real build logic for the monorepo under `source/`, and keep generated outputs inside `artifacts/` so CI can archive them.
