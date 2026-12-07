#!/bin/bash

# 项目备份脚本 - 备份整个项目到 GitHub
# 目标仓库: git@github.com:luochenup/blogbackup.git

echo "🔄 开始备份项目到 GitHub..."

# 设置备份仓库地址
BACKUP_REPO="git@github.com:luochenup/blogbackup.git"
BACKUP_DIR="blogbackup"

# 检查是否存在备份目录
if [ -d "$BACKUP_DIR" ]; then
    echo "📁 发现现有备份目录，更新中..."
    cd "$BACKUP_DIR"
    
    # 拉取最新更改
    echo "⬇️  拉取最新更改..."
    git pull origin main
    
    # 返回项目根目录
    cd ..
else
    echo "📁 创建新的备份目录..."
    # 克隆备份仓库
    git clone "$BACKUP_REPO" "$BACKUP_DIR"
    
    if [ $? -ne 0 ]; then
        echo "❌ 克隆备份仓库失败，请检查仓库地址和SSH密钥配置"
        exit 1
    fi
fi

# 进入备份目录
cd "$BACKUP_DIR"

# 清理备份目录中的所有文件（除了.git目录）
echo "🗑️  清理备份目录..."
find . -maxdepth 1 -not -name '.git' -not -name '.' -exec rm -rf {} +

# 返回项目根目录
cd ..

# 复制项目文件到备份目录（排除不需要的文件和目录）
echo "📋 复制项目文件到备份目录..."

# 使用rsync复制文件，排除不需要的目录和文件
rsync -av --progress \
    --exclude='node_modules/' \
    --exclude='dist/' \
    --exclude='deploy/' \
    --exclude='blogbackup/' \
    --exclude='.git/' \
    --exclude='.nuxt/' \
    --exclude='logs/' \
    --exclude='*.log' \
    --exclude='.DS_Store' \
    --exclude='Thumbs.db' \
    --exclude='*.tmp' \
    --exclude='*.temp' \
    --exclude='.env*' \
    --exclude='*.pid' \
    --exclude='.cache/' \
    --exclude='.vscode/' \
    --exclude='.idea/' \
    ./ "$BACKUP_DIR/"

# 进入备份目录
cd "$BACKUP_DIR"

# 添加所有文件到Git
echo "➕ 添加文件到 Git..."
git add .

# 检查是否有更改
if git diff --staged --quiet; then
    echo "ℹ️  没有检测到更改，无需提交"
else
    # 提交更改
    echo "💾 提交更改..."
    git commit -m "backup: $(date '+%Y-%m-%d %H:%M:%S') - 项目完整备份"
    
    # 推送到远程仓库
    echo "🚀 推送到 GitHub 备份仓库..."
    git push origin main
    
    if [ $? -eq 0 ]; then
        echo "✅ 备份完成！"
        echo "📦 项目已成功备份到: $BACKUP_REPO"
    else
        echo "❌ 推送失败，请检查网络连接和仓库权限"
        exit 1
    fi
fi

# 返回项目根目录
cd ..

echo "🎉 备份流程完成！"
