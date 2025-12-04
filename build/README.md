# Build 目录说明

此目录用于 GitHub Actions 或自建 CI 的构建脚本与产物占位：

- `build-server.sh`：触发构建的入口脚本，可在流水线中调用。
- `artifacts/`：构建结果与相关配置的存放位置（当前为占位示例，包括 `artifacts.json` 以及 docker/web/configs 子目录）。

将业务代码放在 `source/`，部署模板位于 `deploy/`，构建产物输出到 `build/artifacts/`，保持仓库根目录与部署结构一致。
