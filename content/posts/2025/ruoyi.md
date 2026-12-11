---

title: 若依框架
description: 本文档旨在系统介绍基于若依开源框架的前后端分离项目架构、功能模块等。通过阅读本文档，读者能够快速掌握若依框架的核心功能，了解前后端分离模式下的项目搭建、配置、开发，为团队开发提供标准化参考。
date: 2025-08-24 01:16:02
updated: 2025-08-24 03:27:42
image: https://blog-image-umber.vercel.app/Canvas-Ruom-2.webp
categories: [代码]
tags: [代码, 后端, 框架]
recommend: true
---

## 若依系统

### 介绍

**RuoYi**是一个后台管理系统，基于经典技术组合（Spring Boot、Apache Shiro、MyBatis、Thymeleaf）主要目的让开发者注重专注业务，降低技术难度，从而节省人力成本，缩短项目周期，提高软件安全质量，本文介绍前后端分离版本。

### 内置功能

- 用户管理：用户是系统操作者，该功能主要完成系统用户配置。
- 部门管理：配置系统组织机构（公司、部门、小组），树结构展现支持数据权限。
- 岗位管理：配置系统用户所属担任职务。
- 菜单管理：配置系统菜单，操作权限，按钮权限标识等。
- 角色管理：角色菜单权限分配、设置角色按机构进行数据范围权限划分。
- 字典管理：对系统中经常使用的一些较为固定的数据进行维护。
- 参数管理：对系统动态配置常用参数。
- 通知公告：系统通知公告信息发布维护。
- 操作日志：系统正常操作日志记录和查询；系统异常信息日志记录和查询。
- 登录日志：系统登录日志记录查询包含登录异常。
- 在线用户：当前系统中活跃用户状态监控。
- 定时任务：在线（添加、修改、删除)任务调度包含执行结果日志。
- 代码生成：前后端代码的生成（java、html、xml、sql)支持CRUD下载 。
- 系统接口：根据业务代码自动生成相关的api接口文档。
- 服务监控：监视当前系统CPU、内存、磁盘、堆栈等相关信息。
- 缓存监控：对系统的缓存信息查询，命令统计等。
- 在线构建器：拖动表单元素生成相应的Vue代码。
- 连接池监视：监视当期系统数据库连接池状态，可进行分析SQL找出系统性能瓶颈。

### 技术选型

**1、系统环境**

- Java EE 8
- Servlet 3.0
- Apache Maven 3

**2、主框架**

- Spring Boot 2.2.x
- Spring Framework 5.2.x
- Spring Security 5.2.x

**3、持久层**

- Apache MyBatis 3.5.x
- Hibernate Validation 6.0.x
- Alibaba Druid 1.2.x

**4、视图层**

- Vue 2.6.x
- Axios 0.21.x
- Element 2.15.x

### 限制

**系统需求**

- JDK >= 1.8
- MySQL >= 5.7
- Maven >= 3.0
- Node >= 12
- Redis >= 3

### 运行系统

前往`Gitee`下载页面([https://gitee.com/y_project/RuoYi-Vue (opens new window)](https://gitee.com/y_project/RuoYi-Vue))下载解压到工作目录

#### 后端

1.打开idea菜单 `File` -> `Import`，然后选择 `Maven` -> `Existing Maven Projects`，点击 `Next`> 按钮，选择工作目录，然后点击 `Finish` 按钮，即可成功导入。

2.再次确认项目maven/JDK

**JDK**：

File` -> `Project Structure

![image-20250525144514039](https://blog-image-umber.vercel.app/PicGoimage-20250525144514039.png)

**Maven**：
打开idea菜单 `Settings | Build, Execution, Deployment | Build Tools | Maven`

![image-20250525145258334](https://blog-image-umber.vercel.app/PicGoimage-20250525145258334.png)

3.修改数据源等配置信息

1. ` [application.yml](../../IdeaProjects/RuoYi-Vue-master/ruoyi-admin/src/main/resources/application.yml) `：

```
ruoyi.profile: **文件路径 示例（ Windows配置D:/ruoyi/uploadPath，Linux配置 /home/ruoyi/uploadPath）**

redis.host/port
```

2. ` [application-druid.yml](../../IdeaProjects/RuoYi-Vue-master/ruoyi-admin/src/main/resources/application-druid.yml) `

```
spring:
    datasource:
        type: com.alibaba.druid.pool.DruidDataSource
        driverClassName: com.mysql.cj.jdbc.Driver
        druid:
            # 主库数据源
            master:
                url: jdbc:mysql://localhost:3306/ry-vue?useUnicode=true&characterEncoding=utf8&zeroDateTimeBehavior=convertToNull&useSSL=true&serverTimezone=GMT%2B8
                username: root
                password: xxxx
```

 3.导入sql数据文件，sql文件存在于下载的项目中(如下图片navicate配置截图)：

![image-20250525150154694](https://blog-image-umber.vercel.app/PicGoimage-20250525150154694.png)

4.启动项目` [RuoYiApplication.java](../../IdeaProjects/RuoYi-Vue-master/ruoyi-admin/src/main/java/com/ruoyi/RuoYiApplication.java) `

![image-20250525150626270](https://blog-image-umber.vercel.app/PicGoimage-20250525150626270.png)

#### 前端

1.打开idea菜单 `File` -> `open`->` [ruoyi-ui](../../IdeaProjects/RuoYi-Vue-master/ruoyi-ui) `

2.进入项目等控制台,安装对应依赖：

![image-20250525151349650](https://blog-image-umber.vercel.app/PicGoimage-20250525151349650.png)

```
npm install

# 强烈建议不要用直接使用 cnpm 安装，会有各种诡异的 bug，可以通过重新指定 registry 来解决 npm 安装速度慢的问题。
npm install --registry=https://registry.npmmirror.com

# 本地开发 启动项目
npm run dev

```

![image-20250525152244535](https://blog-image-umber.vercel.app/PicGoimage-20250525152244535.png)

打开浏览器，输入：local:ip  默认账户/密码 admin/admin123

![image-20250525152447410](https://blog-image-umber.vercel.app/PicGoimage-20250525152447410.png)
