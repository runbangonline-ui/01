# Web workspace Docker assets

This directory contains Dockerfiles for the web monorepo. Because the Dockerfiles need access to the **apps workspace root** (`source`: package.json, pnpm-lock.yaml, apps/, packages/, etc.), make sure the build context points there.

## Building the web image

From anywhere in the repo you can run:

```bash
./docker/build-web.sh
```

The script wraps the correct `docker build` invocation:

```bash
docker build -f docker/Dockerfile.web -t rbjt-web ..
```

Alternatively, from the repository root you can run:

```bash
docker build -f source/infra/docker/Dockerfile.web -t rbjt-web source
```

Both commands use the `source` workspace as the build context so `package.json` is available during `pnpm install` and the build does not fail.
