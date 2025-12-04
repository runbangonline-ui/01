三个脚本联动说明（最终大厂级流程）

把github内容分发/复制/软连接到vps的/srv/和/etc/里初始化	bash /srv/srv/sh/01.sh	VPS初始化

✔ 部署	bash /srv/srv/sh/deploy_web.sh	自动决定 blue/green → 构建 → 健康检查 成功后自动切换环境。

✔ 手动切换（不构建）	bash /srv/srv/sh/switch.sh blue	

✔ 手动切换（不构建）	bash /srv/srv/sh/switch.sh green	

✔ 回滚	bash /srv/srv/sh/rollback_web.sh	自动切回上一个稳定环境。



