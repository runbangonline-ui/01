# Deployment Templates

This directory matches the standardized deployment layout:

- `nginx/`: base nginx configuration shared by all environments, including placeholder upstream definitions for blue/green slots.
- `prod-blue-template/` and `prod-green-template/`: environment-specific templates with compose, env, conf, scripts, release, and source folders.
- `prod-template/`: generic scaffold for creating new production environments.

Copy and adapt the template folders when provisioning a new environment. Populate the upstream configuration files and docker-compose definitions with the actual services before deploying.
