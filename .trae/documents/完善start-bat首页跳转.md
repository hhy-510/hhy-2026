# 完善 start.bat：运行后自动跳转前端首页

## Summary

重写根目录 [start.bat](file:///d:/高级网页设计/24001010510-何昊岩/start.bat) 的启动流程：在启动后端后**轮询 `/api/health` 确认服务就绪**，再自动用默认浏览器打开前端首页 `http://localhost:510/index.html`；若服务已在运行则直接复用并打开首页；超时则给出明确提示并仍尝试打开。仅改动 `start.bat`，不涉及前端页面、后端代码与数据库。

## Current State Analysis

- [app.js](file:///d:/高级网页设计/24001010510-何昊岩/backend/app.js#L20-L25)：`express.static(frontend)` 托管前端，根路径即返回 [index.html](file:///d:/高级网页设计/24001010510-何昊岩/frontend/index.html)；提供 `GET /api/health` 用于探活（返回 `{"code":0,...}`）。
- [start.bat](file:///d:/高级网页设计/24001010510-何昊岩/start.bat#L39-L56) 现状：
  1. 用 `netstat` 判断 510 端口，空闲则 `start "he-server" cmd /k node app.js` 新窗口启动；
  2. 固定 `timeout /t 2` 后执行 `start "" http://localhost:510` 打开浏览器。
- 现存问题：
  - 固定 2 秒等待并不可靠：首次 `node app.js`（依赖刚装、磁盘冷启动）可能超过 2 秒，浏览器打开时出现「无法访问此网站」；
  - 未验证服务真的启动成功（例如端口被其它程序占用、node 报错退出时，仍会打开浏览器）；
  - 打开的是根路径而非显式的首页地址；
  - 输出提示不够明确，无法区分「服务已在运行」与「刚启动完成」。

## Proposed Changes

### 唯一修改文件：`start.bat`

保留现有的头部注释块、UTF-8 无 BOM + `chcp 65001`、依赖安装（`cnpm` 优先、失败回退 `npm`）与 510 端口占用判断逻辑，替换第 39 行之后的启动/打开部分：

1. **启动后端**（保持不变）
   - 端口空闲：`pushd backend` → `start "he-server" cmd /k node app.js` → `popd`，提示「后端服务已在新窗口启动」；
   - 端口已占用：提示「510 端口已在监听，直接复用」。

2. **服务就绪轮询**（新增，替代固定 `timeout /t 2`）
   - 用系统自带 PowerShell 探测，最多 20 次、每次间隔 1 秒：

```bat
set /a he_retry=0
:he_wait
set /a he_retry+=1
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:510/api/health' -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; exit 1" >nul 2>nul
if not errorlevel 1 goto he_ready
if %he_retry% geq 20 goto he_timeout
timeout /t 1 /nobreak >nul
goto he_wait
```

   - 说明：使用 `goto` 标签而非括号块，避免 `%he_retry%` 在括号内提前展开的问题，无需开启延迟变量。

3. **自动跳转首页**
   - 就绪分支：`echo 服务已就绪，正在打开前端首页...` → `start "" "http://localhost:510/index.html"`；
   - 超时分支：`echo [警告] 等待服务就绪超时，仍尝试打开首页...` → 同样 `start "" "http://localhost:510/index.html"`，便于用户自行查看后端窗口报错；
   - 两分支结束后统一 `echo.` + 完成提示 + `pause`。

4. **配套文案调整**
   - 步骤号仍为 `[1/3] 依赖` → `[2/3] 启动后端` → `[3/3] 打开前端首页`；
   - 删除末尾「若页面未自动打开，请手动访问」改为「若浏览器未自动打开，请手动访问 http://localhost:510/index.html」。

### 记录文件

- 按 AGENTS.md 约定，向 [hehaoyan_prompt.md](file:///d:/高级网页设计/24001010510-何昊岩/hehaoyan_prompt.md) **追加**本次指令记录（时间 | 提示词全文 | 大模型名称）。
- 不涉及接口与数据库变更，`he_interface.md`、`he_database.md` 不改。

## Assumptions & Decisions

- 跳转方式：用 `start` 调起系统默认浏览器新标签页打开，不做「关闭旧标签」等侵入操作。
- 就绪判定标准：`/api/health` 返回 HTTP 200，足以说明 Express 已在 510 端口提供静态与接口服务。
- 探活使用 PowerShell（Windows 自带），不引入 curl 等额外依赖；探测过程静默（`>nul 2>nul`）。
- 超时仍打开页面：避免用户误以为脚本失败，同时保留后端窗口供排查。
- 不自动 git 提交（用户未要求）。

## Verification Steps

1. 若当前有服务占用 510（后台 `node app.js`），先停止，确保端口空闲。
2. 双击 `start.bat`：应弹出 `he-server` 窗口并输出「服务已就绪」后自动打开 `http://localhost:510/index.html`，页面显示华住会首页与星空背景。
3. 服务运行中再次双击 `start.bat`：应提示「510 端口已在监听」，随后仍自动打开首页且不重复启动 node。
4. 临时改端口（如先把 `backend/.env` 的 PORT 设为 511 再运行）验证超时分支提示，验证后还原（本步骤可选，仅手工验证用）。
5. 检查 `start.bat` 仍为 UTF-8 无 BOM、控制台中文不乱码，文件头注释块完整。
