#!/bin/bash
# 发布 Nuxt 源码到现有仓库；Vercel 负责构建和上线。
set -Eeuo pipefail

PROJECT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
TARGET_REPO="https://github.com/luochenup/blog_vue.git"
TARGET_BRANCH="main"
VERCEL_PROJECT_URL="https://vercel.com/luochenups-projects/blog-vue"
SITE_URL="https://blog-vue-phi.vercel.app"
DRY_RUN=false
SKIP_BUILD=false
TEMP_DIR=""

usage() {
    cat <<'HELP'
用法：./deploy.sh [--dry-run] [--skip-build]

默认：测试 → 刷新数据并构建 Vercel 服务端 → 隔离目录准备源码提交 → 普通推送。
  --dry-run     完成检查、构建和本地提交，但不推送；退出时删除临时副本。
  --skip-build  仅跳过数据刷新和构建，仍运行测试；仅用于刚验证过且未变化的源码。
  -h, --help    显示帮助。

需要 Git、pnpm 和 Node.js 22。使用已有代理环境与 Git 配置。
脚本不会清理当前工作区，也不会强制推送或改写远程历史。
HELP
}

die() { printf '错误：%s\n' "$*" >&2; exit 1; }
log() { printf '%s\n' "$*"; }
cleanup() {
    local exit_status=$?
    # TEMP_DIR 只可能是本次 mktemp 创建的目录。
    if [[ -n "${TEMP_DIR}" && -d "${TEMP_DIR}" ]]; then
        rm -rf -- "${TEMP_DIR}" || true
    fi
    exit "${exit_status}"
}
trap cleanup EXIT
trap 'printf "发布已停止（第 %s 行）；请处理上方错误后重试。\n" "${LINENO}" >&2' ERR

for arg in "$@"; do
    case "${arg}" in
        --dry-run) DRY_RUN=true ;;
        --skip-build) SKIP_BUILD=true ;;
        -h|--help) usage; exit 0 ;;
        *) usage >&2; die "未知参数：${arg}" ;;
    esac
done

cd "${PROJECT_DIR}"
for command in git pnpm node mktemp; do
    command -v "${command}" >/dev/null 2>&1 || die "找不到 ${command}，请先安装。"
done

# 从项目指定的常见版本管理目录选择 Node 22；不下载或更改全局版本。
if [[ "$(node -p 'process.versions.node.split(".")[0]')" != 22 ]]; then
    NODE_VERSION="$(tr -d '[:space:]' < .nvmrc)"
    [[ "${NODE_VERSION}" =~ ^22\.[0-9]+\.[0-9]+$ ]] || die '.nvmrc 必须指定 Node 22 的完整版本。'
    for node_dir in \
        "${PNPM_HOME:-${HOME}/Library/pnpm}/nodejs/${NODE_VERSION}/bin" \
        "${HOME}/.local/share/pnpm/nodejs/${NODE_VERSION}/bin" \
        "${HOME}/.nvm/versions/node/v${NODE_VERSION}/bin"; do
        if [[ -x "${node_dir}/node" && "$("${node_dir}/node" -p 'process.versions.node.split(".")[0]')" == 22 ]]; then
            export PATH="${node_dir}:${PATH}"
            break
        fi
    done
fi
[[ "$(node -p 'process.versions.node.split(".")[0]')" == 22 ]] || die '请安装并切换到 Node.js 22 后重试。'
[[ "$(git rev-parse --show-toplevel)" == "${PROJECT_DIR}" ]] || die 'deploy.sh 必须位于项目 Git 根目录。'
for file in package.json pnpm-lock.yaml nuxt.config.ts vercel.json; do
    [[ -f "${file}" ]] || die "缺少源码文件：${file}"
done

log "项目：${PROJECT_DIR}"
log "运行环境：Node $(node --version)，pnpm $(pnpm --version)"
log '运行项目测试…'
pnpm test
if "${SKIP_BUILD}"; then
    log '已跳过数据刷新和构建；此模式仅用于刚验证过且未变化的源码。'
else
    log '刷新数据并构建 Vercel 服务端…'
    # build:vercel 设置 NITRO_PRESET=vercel 和实时 API 模式，build 先刷新数据。
    pnpm build:vercel
fi

TEMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/blog-deploy.XXXXXXXX")"
PUBLISH_DIR="${TEMP_DIR}/publish"
FILE_LIST="${TEMP_DIR}/source-files"
git ls-files --cached --others --exclude-standard -z -- . > "${FILE_LIST}"

excluded() {
    case "/$1/" in
        */.git/*|*/node_modules/*|*/.pnpm-store/*|*/.npm/*|*/.yarn/cache/*|\
        */.nuxt/*|*/.output/*|*/.nitro/*|*/.cache/*|*/.data/*|*/.vercel/*|\
        */dist/*|*/deploy/*|*/.deploy/*|*/blogbackup/*|*/coverage/*|*/logs/*|\
        */.idea/*|*/.fleet/*|*/.vscode/*|*/__pycache__/*|\
        */.ssh/*|*/.aws/*|*/.gnupg/*|*/.config/*) return 0 ;;
    esac
    case "${1##*/}" in
        .env*|.DS_Store|*.log|*.pem|*.key|*.p12|*.pfx|*.keystore|\
        id_rsa*|id_ed25519*|.netrc|.git-credentials|.pypirc|\
        *credentials*.json|*service-account*.json) return 0 ;;
    esac
    return 1
}

reject_symlinks() {
    local source_path="$1"
    while :; do
        [[ ! -L "${source_path}" ]] || die "发布源码不接受符号链接，请先检查：${source_path}"
        [[ "${source_path}" == */* ]] || break
        source_path="${source_path%/*}"
    done
}

log "读取发布仓库 ${TARGET_BRANCH} 的最新提交…"
# 只需当前分支顶端即可追加发布提交，减少传输；普通推送仍保留远程全部历史。
git clone --depth 1 --single-branch --branch "${TARGET_BRANCH}" "${TARGET_REPO}" "${PUBLISH_DIR}"

# 仅清理 mktemp 内的克隆，保留其 .git 与已有历史。
find "${PUBLISH_DIR}" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf -- {} +
COPIED=0
while IFS= read -r -d '' path; do
    excluded "${path}" && continue
    # Git 索引可能还含有在工作区已删除的路径。
    [[ -e "${path}" || -L "${path}" ]] || continue
    reject_symlinks "${path}"
    [[ -f "${path}" ]] || continue
    case "${path##*/}" in
        .npmrc|.yarnrc|.yarnrc.yml)
            if LC_ALL=C grep -Eiq '(_auth(Token)?|_password|npmAuthToken|npmAuthIdent|(^|[[:space:]])password)[[:space:]:=]' "${path}"; then
                die "依赖配置可能含凭据，请改用部署平台环境变量：${path}"
            fi
            ;;
    esac
    mkdir -p -- "${PUBLISH_DIR}/$(dirname -- "${path}")"
    cp -p -- "${path}" "${PUBLISH_DIR}/${path}"
    COPIED=$((COPIED + 1))
done < "${FILE_LIST}"
[[ "${COPIED}" -gt 0 ]] || die '没有可发布的源码。'
for file in package.json pnpm-lock.yaml nuxt.config.ts vercel.json; do
    [[ -f "${PUBLISH_DIR}/${file}" ]] || die "源码快照缺少：${file}"
done

# 文件已经过上面的明确排除；保留源仓库中有意跟踪的忽略文件。
git -C "${PUBLISH_DIR}" add --all --force
if git -C "${PUBLISH_DIR}" diff --cached --quiet; then
    log '源码快照与发布仓库一致，无需提交或推送。'
    log "Vercel 项目：${VERCEL_PROJECT_URL}"
    exit 0
fi

# 只设置临时仓库身份，不修改项目或全局 Git 配置。
AUTHOR_NAME="$(git config user.name || git log -1 --format=%an)"
AUTHOR_EMAIL="$(git config user.email || git log -1 --format=%ae)"
[[ -n "${AUTHOR_NAME}" && -n "${AUTHOR_EMAIL}" ]] || die '请为项目配置 Git user.name 和 user.email。'
git -C "${PUBLISH_DIR}" config --local user.name "${AUTHOR_NAME}"
git -C "${PUBLISH_DIR}" config --local user.email "${AUTHOR_EMAIL}"
SOURCE_COMMIT="$(git rev-parse --short HEAD)"
git -C "${PUBLISH_DIR}" diff --cached --stat
git -C "${PUBLISH_DIR}" commit -m "Deploy Nuxt source from ${SOURCE_COMMIT} ($(date '+%Y-%m-%d %H:%M:%S %z'))"
DEPLOY_COMMIT="$(git -C "${PUBLISH_DIR}" rev-parse --short HEAD)"

if "${DRY_RUN}"; then
    log "试运行完成：已准备 ${COPIED} 个源码文件，临时提交 ${DEPLOY_COMMIT}；未推送。"
    log '临时副本将清理，正式发布时会重新检查和准备提交。'
else
    # 普通推送；远程若有新提交，Git 会拒绝覆盖，重新运行即可基于新历史发布。
    git -C "${PUBLISH_DIR}" push origin "HEAD:${TARGET_BRANCH}"
    log "源码已推送：${DEPLOY_COMMIT}。推送成功不代表 Vercel 已上线。"
fi
log "请确认 Vercel 构建 Ready，并访问 ${SITE_URL} 检查评论、天气和早报。"
log "Vercel 项目：${VERCEL_PROJECT_URL}"
