# 高校学生就业信息与去向分析平台

技术栈：Spring Boot 3 + Java 17 + MySQL 8 + Vue 3 + Vite + Element Plus + ECharts 5。

## 项目结构

- `backend/`：Spring Boot REST API、认证拦截、业务接口与真实统计计算
- `frontend/`：Vue 3 管理后台，支持明暗主题与本地演示数据回退
- `database/schema.sql`：数据库表结构、索引与演示数据

## 一、运行后端

1. 安装 JDK 17、Maven 3.9+、MySQL 8。
2. 创建数据库并导入 `database/schema.sql`。
3. 检查 `backend/src/main/resources/application.yml` 中的数据库连接配置（可通过 `DB_PASSWORD` 环境变量覆盖密码）。
4. 在 `backend/` 目录执行：

   ```bash
   mvn spring-boot:run
   ```

默认接口地址：`http://localhost:8080/api`。

### 演示账号

首次启动时后端会自动初始化以下账号（密码使用 BCrypt 加密存储）：

| 账号 | 密码 | 角色 |
| --- | --- | --- |
| `admin` | `admin123` | 超级管理员 |
| `teacher` | `123456` | 就业指导教师 |
| `college` | `123456` | 学院管理员 |

> 登录令牌为服务端内存会话，有效期 8 小时；退出登录会立即失效。正式部署前请接入生产级会话/网关方案。

## 二、运行前端

1. 安装 Node.js 20 LTS。
2. 在 `frontend/` 目录执行：

   ```bash
   npm install
   npm run dev
   ```

3. 浏览器打开 `http://localhost:5173`。
4. Vite 已将 `/api` 代理至 `http://localhost:8080`。

**演示模式**：如果后端未启动，前端会自动切换到浏览器本地演示数据，并在顶栏显示“演示模式”标记。演示数据支持完整的增删改查、审核、筛选与统计；修改仅保存在当前浏览器 `localStorage`。点击顶栏标记或在系统设置中可重置。

## 已实现功能

### 认证与权限

- 基于数据库账号与 BCrypt 的真实登录校验
- 服务端令牌签发、8 小时有效期、退出即失效
- 全局登录拦截与 401 自动跳转
- 用户管理：新增、编辑、密码重置、启用/停用、删除保护

### 数据与业务

- 学生档案：搜索、学院/年份筛选、新增、编辑、删除、CSV 导入导出
- 就业去向：学生、学院、年份、类型、状态多维筛选，CRUD 与 CSV 导出
- 审核中心：待审核/通过/驳回列表，单条审核、批量通过/驳回、驳回原因必填
- 学院管理：组织配置与落实率统计联动，改名自动同步学生与用户归属
- 通知公告：发布、维护与顶栏消息预览
- 系统设置：平台参数、审核策略、备份策略配置与数据快照导出

### 统计与分析

- 概览指标按年份、学院实时计算，不再使用写死数据
- 趋势、去向分布、学院排名、地区分布、行业流向、月度动态、能力雷达全部来自业务数据
- 独立多维分析页，支持年份 + 学院联合筛选与学院质量矩阵
- 驾驶舱与分析页支持 CSV 报告导出

### 界面设计

- 深色/浅色双主题，顶栏一键切换并持久化
- Bento 网格驾驶舱、渐变光晕、数据仪表盘、迷你趋势线、悬停微交互
- 响应式布局：桌面侧边栏、移动端抽屉导航、窄屏表格与卡片自适应
- 登录页重构为品牌视觉 + 数据指标 + 快速账号填充

## 三、主要 API

| 分类 | 接口 |
| --- | --- |
| 认证 | `POST /api/auth/login`、`GET /api/auth/me`、`POST /api/auth/logout` |
| 学生 | `GET/POST /api/students`、`PUT/DELETE /api/students/{id}` |
| 去向 | `GET/POST /api/destinations`、`PUT/DELETE /api/destinations/{id}` |
| 审核 | `GET /api/audit`、`PUT /api/audit/{id}`、`POST /api/audit/batch` |
| 学院 | `GET/POST /api/colleges`、`PUT/DELETE /api/colleges/{id}` |
| 用户 | `GET/POST /api/users`、`PUT/DELETE /api/users/{id}` |
| 设置 | `GET/PUT /api/settings` |
| 公告 | `GET/POST /api/notices`、`DELETE /api/notices/{id}` |
| 统计 | `GET /api/statistics/summary`、`overview`、`trend`、`destinations`、`colleges`、`regions`、`industries`、`monthly`、`radar`、`recent` |

## 四、生产化建议

- 将内存令牌替换为 JWT / Redis 会话，并增加角色级接口权限校验
- 增加操作审计日志、文件上传病毒扫描与导入字段级校验
- 数据库连接密码通过环境变量或密钥管理服务注入
- 对接真实就业数据源，定期校验毕业去向与审核状态一致性

> 初始统计数值和学生记录属于演示数据，不代表任何真实高校。
