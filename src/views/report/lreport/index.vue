<template>
  <div class="lreport-page">
    <!-- 顶部统计 -->
    <div class="lreport-stats">
      <el-card shadow="never" class="stat-card">
        <div class="stat-item">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">全部报表</div>
        </div>
      </el-card>
      <el-card shadow="never" class="stat-card">
        <div class="stat-item">
          <div class="stat-value primary">{{ stats.mine }}</div>
          <div class="stat-label">我创建的</div>
        </div>
      </el-card>
      <el-card shadow="never" class="stat-card">
        <div class="stat-item">
          <div class="stat-value success">{{ stats.public }}</div>
          <div class="stat-label">公开报表</div>
        </div>
      </el-card>
      <el-card shadow="never" class="stat-card">
        <div class="stat-item">
          <div class="stat-value warning">{{ stats.private }}</div>
          <div class="stat-label">私有报表</div>
        </div>
      </el-card>
    </div>

    <!-- 工具栏 -->
    <el-card shadow="never" class="toolbar-card">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-input
            v-model="queryParams.keyword"
            placeholder="搜索报表名称..."
            :prefix-icon="Search"
            clearable
            class="search-input"
            @input="handleSearch"
          />
          <el-select
            v-model="queryParams.visibility"
            placeholder="可见性"
            clearable
            class="filter-select"
            @change="fetchList"
          >
            <el-option label="全部" value="" />
            <el-option label="公开" value="public" />
            <el-option label="私有" value="private" />
          </el-select>
          <el-select
            v-model="queryParams.mine"
            placeholder="创建者"
            clearable
            class="filter-select"
            @change="fetchList"
          >
            <el-option label="全部" value="" />
            <el-option label="我创建的" value="1" />
          </el-select>
        </div>
        <div class="toolbar-right">
          <!-- 批量导出（有选中时显示） -->
          <el-button
            v-if="selectedIds.length > 0"
            :icon="Download"
            :loading="batchExporting"
            @click="handleBatchExport"
            v-hasPermi="['databi:lreport:export']"
          >
            批量导出 ({{ selectedIds.length }})
          </el-button>
          <!-- 视图切换 -->
          <el-button-group class="view-toggle">
            <el-button
              :type="viewMode === 'card' ? 'primary' : ''"
              :icon="Grid"
              @click="switchView('card')"
            />
            <el-button
              :type="viewMode === 'table' ? 'primary' : ''"
              :icon="List"
              @click="switchView('table')"
            />
          </el-button-group>
          <el-button :icon="Upload" @click="triggerImport" v-hasPermi="['databi:lreport:import']">
            导入报表
          </el-button>
          <el-button type="primary" :icon="Plus" @click="openDesigner()">
            新建报表
          </el-button>
        </div>
        <!-- 隐藏的文件选择器 -->
        <input
          ref="importFileRef"
          type="file"
          accept=".xml,.ureport.xml"
          style="display: none"
          @change="handleFileSelected"
        />
      </div>
    </el-card>

    <!-- 两栏布局：左侧文件夹 + 右侧内容 -->
    <div class="lreport-body">
      <!-- 左侧文件夹面板 -->
      <el-card shadow="never" class="folder-sidebar">
        <FolderPanel
          ref="folderPanelRef"
          v-model="currentFolderId"
          :total-count="stats.total"
          :folders="allFolders"
          @change="onFolderChange"
        />
      </el-card>

      <!-- 右侧报表列表 -->
      <div class="lreport-content">
    <!-- 卡片视图 -->
    <div v-if="viewMode === 'card'" v-loading="loading" class="card-grid">
      <div
        v-for="item in reportList"
        :key="item.id"
        class="report-card"
        @click="openDesigner(item.path)"
      >
        <!-- 报表预览缩略图区域 -->
        <div class="report-thumb">
          <!-- 仿报表表格预览 -->
          <div class="thumb-table">
            <div class="thumb-header">
              <div class="thumb-cell wide"></div>
              <div class="thumb-cell"></div>
              <div class="thumb-cell"></div>
            </div>
            <div class="thumb-row" v-for="n in 4" :key="n">
              <div class="thumb-cell wide" :style="{ opacity: 1 - n * 0.15 }"></div>
              <div class="thumb-cell" :style="{ opacity: 1 - n * 0.15 }"></div>
              <div class="thumb-cell" :style="{ opacity: 1 - n * 0.15 }"></div>
            </div>
          </div>
          <!-- 访问次数角标已移除 -->
          <!-- 悬浮操作层 -->
          <div class="report-actions-overlay" @click.stop>
            <el-button
              type="primary"
              size="small"
              :icon="Edit"
              @click="openDesigner(item.path)"
            >设计</el-button>
            <el-button
              size="small"
              :icon="View"
              @click="openPreview(item.path)"
            >预览</el-button>
          </div>
        </div>
        <!-- 报表信息 -->
        <div class="report-info">
          <div class="report-name" :title="item.name">{{ item.name }}</div>
          <div class="report-meta">
            <el-tag
              :type="item.visibility === 'public' ? 'success' : 'info'"
              size="small"
              effect="plain"
            >
              {{ item.visibility === 'public' ? '公开' : '私有' }}
            </el-tag>
            <el-tag size="small" effect="plain" class="version-tag">
              v{{ item.version }}
            </el-tag>
          </div>
          <div class="report-footer">
            <div class="report-creator">
              <el-avatar :size="16" class="creator-avatar">
                {{ item.creatorName?.charAt(0) }}
              </el-avatar>
              <span>{{ item.creatorName }}</span>
            </div>
            <div class="report-time">{{ formatTime(item.updateTime) }}</div>
          </div>
        </div>
        <!-- 更多操作 -->
        <div class="report-more" @click.stop>
          <el-dropdown trigger="click" @command="handleCommand($event, item)">
            <el-icon class="more-icon"><MoreFilled /></el-icon>
            <template #dropdown>
                <el-dropdown-menu>
                <el-dropdown-item command="version" :icon="Clock">
                  版本历史
                </el-dropdown-item>
                <el-dropdown-item command="permission" :icon="Lock">
                  权限管理
                </el-dropdown-item>
                <el-dropdown-item command="share" :icon="Share">
                  分享链接管理
                </el-dropdown-item>
                <el-dropdown-item command="move" :icon="FolderOpened">
                  移动
                </el-dropdown-item>
                <el-dropdown-item
                  command="visibility"
                  :icon="item.visibility === 'public' ? Hide : View"
                >
                  {{ item.visibility === 'public' ? '设为私有' : '设为公开' }}
                </el-dropdown-item>
                <el-dropdown-item command="export" :icon="Download">
                  导出报表
                </el-dropdown-item>
                <el-dropdown-item divided command="delete" :icon="Delete" class="danger-item">
                  删除报表
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="!loading && reportList.length === 0" class="empty-state">
        <el-empty description="暂无报表，点击「新建报表」开始设计" />
      </div>
    </div>

    <!-- 表格视图 -->
    <el-card v-else shadow="never" class="table-card">
      <el-table
        v-loading="loading"
        :data="reportList"
        row-class-name="report-row"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="44" />
        <el-table-column label="报表名称" min-width="200">
          <template #default="{ row }">
            <div class="table-name-cell">
              <el-icon class="table-doc-icon"><Document /></el-icon>
              <span class="table-report-name">{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="可见性" width="90">
          <template #default="{ row }">
            <el-tag
              :type="row.visibility === 'public' ? 'success' : 'info'"
              size="small"
              effect="plain"
            >
              {{ row.visibility === 'public' ? '公开' : '私有' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="版本" width="80">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">v{{ row.version }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建者" width="120">
          <template #default="{ row }">
            <div class="table-creator">
              <el-avatar :size="20">{{ row.creatorName?.charAt(0) }}</el-avatar>
              <span>{{ row.creatorName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="更新时间" width="160" prop="updateTime">
          <template #default="{ row }">
            <span class="time-text">{{ formatTime(row.updateTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="table-action-btns">
              <el-button type="primary" link @click="openDesigner(row.path)">设计</el-button>
              <el-button link @click="openPreview(row.path)">预览</el-button>
              <el-dropdown trigger="click" @command="handleCommand($event, row)">
                <el-button link>
                  更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="version" :icon="Clock">版本历史</el-dropdown-item>
                    <el-dropdown-item command="permission" :icon="Lock">权限管理</el-dropdown-item>
                    <el-dropdown-item command="share" :icon="Share">分享链接管理</el-dropdown-item>
                    <el-dropdown-item command="move" :icon="FolderOpened">移动</el-dropdown-item>
                    <el-dropdown-item command="visibility" :icon="View">
                      {{ row.visibility === 'public' ? '设为私有' : '设为公开' }}
                    </el-dropdown-item>
                    <el-dropdown-item command="export" :icon="Download">导出报表</el-dropdown-item>
                    <el-dropdown-item divided command="delete" :icon="Delete">
                      <span class="text-red-500">删除</span>
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

      </div> <!-- /lreport-content -->
    </div> <!-- /lreport-body -->

    <!-- 版本历史抽屉 -->
    <el-drawer
      v-model="versionDrawer.visible"
      title="版本历史"
      size="480px"
      direction="rtl"
      class="version-drawer"
    >
      <div class="version-list">
        <div
          v-for="v in versionDrawer.versions"
          :key="v.version"
          class="version-item"
          :class="{ current: v.isCurrent }"
        >
          <div class="version-header">
            <div class="version-tag-wrap">
              <el-tag :type="v.isCurrent ? 'primary' : 'info'" size="small">
                v{{ v.version }}
              </el-tag>
              <el-tag v-if="v.isCurrent" type="success" size="small" effect="plain">
                当前版本
              </el-tag>
            </div>
            <div class="version-actions">
              <el-button size="small" :icon="View" @click="handleVersionPreview(v)">
                查看
              </el-button>
              <el-button size="small" :icon="Download" @click="handleVersionDownload(v)">
                下载
              </el-button>
              <el-button
                v-if="!v.isCurrent"
                size="small"
                type="warning"
                plain
                @click="handleRollback(v)"
              >
                回滚
              </el-button>
            </div>
          </div>
          <div class="version-meta">
            <span>{{ v.creatorName }}</span>
            <span class="meta-divider">·</span>
            <span>{{ formatTime(v.createTime) }}</span>
          </div>
          <div v-if="v.changeLog && v.changeLog !== '当前版本'" class="version-log">{{ v.changeLog }}</div>
        </div>
      </div>
    </el-drawer>

    <!-- 权限管理抽屉 -->
    <el-drawer
      v-model="permDrawer.visible"
      title="权限管理"
      size="480px"
      direction="rtl"
      class="perm-drawer"
    >
      <div class="perm-drawer-content">

        <!-- 报表名上下文 -->
        <div class="perm-report-info">
          <el-icon><Document /></el-icon>
          <span class="perm-report-name">{{ permDrawer.reportName }}</span>
        </div>

        <!-- 添加授权区域 -->
        <div class="perm-add-card">
          <div class="perm-add-title">添加授权</div>
          <!-- 类型切换 -->
          <el-radio-group
            v-model="permForm.subjectType"
            size="small"
            style="margin-bottom: 10px"
            @change="() => { permForm.subjectId = null; permForm.subjectOptions = [] }"
          >
            <el-radio-button value="user">用户</el-radio-button>
            <el-radio-button value="role">角色</el-radio-button>
            <el-radio-button value="dept">部门</el-radio-button>
          </el-radio-group>
          <!-- 搜索 + 权限 + 添加 -->
          <div class="perm-add-row">
            <el-select
              v-model="permForm.subjectId"
              filterable
              remote
              :remote-method="searchSubjects"
              placeholder="搜索用户/角色/部门..."
              style="flex: 1; min-width: 0"
              clearable
              @visible-change="onPermSelectOpen"
            >
              <el-option
                v-for="s in permForm.subjectOptions"
                :key="s.id"
                :label="s.name"
                :value="s.id"
              />
            </el-select>
            <el-select v-model="permForm.permission" style="width: 80px">
              <el-option label="查看" value="view" />
              <el-option label="编辑" value="edit" />
              <el-option label="管理" value="manage" />
            </el-select>
            <el-button type="primary" :icon="Plus" @click="addPermission">添加</el-button>
          </div>
        </div>

        <!-- 已授权列表 -->
        <div class="perm-list-section">
          <div class="perm-list-header">
            <span class="perm-list-title">已授权</span>
            <el-tag type="info" size="small" round>{{ permDrawer.perms.length }}</el-tag>
          </div>

          <div v-loading="permDrawer.loading" class="perm-table-wrap">
            <!-- 无数据 -->
            <el-empty
              v-if="!permDrawer.loading && permDrawer.perms.length === 0"
              description="暂无授权，仅创建者可访问"
              :image-size="64"
            />

            <!-- 授权列表 -->
            <div
              v-for="perm in permDrawer.perms"
              :key="perm.id"
              class="perm-row"
            >
              <!-- 头像 + 名称 + 类型 -->
              <div class="perm-subject">
                <el-avatar
                  :size="32"
                  :style="{ background: subjectAvatarColor(perm.subjectType) }"
                >
                  <el-icon style="font-size: 16px">
                    <User v-if="perm.subjectType === 'user'" />
                    <UserFilled v-else-if="perm.subjectType === 'role'" />
                    <OfficeBuilding v-else />
                  </el-icon>
                </el-avatar>
                <div class="perm-subject-info">
                  <span class="perm-subject-name">{{ perm.subjectName || '—' }}</span>
                  <el-tag
                    size="small"
                    effect="plain"
                    :type="{ user: '', role: 'warning', dept: 'success' }[perm.subjectType]"
                  >
                    {{ { user: '用户', role: '角色', dept: '部门' }[perm.subjectType] }}
                  </el-tag>
                </div>
              </div>

              <!-- 权限下拉（可直接修改） -->
              <div class="perm-actions">
                <el-select
                  :model-value="perm.permission"
                  size="small"
                  style="width: 76px"
                  @change="(val: string) => updatePermission(perm, val)"
                >
                  <el-option label="查看" value="view" />
                  <el-option label="编辑" value="edit" />
                  <el-option label="管理" value="manage" />
                </el-select>
                <el-button
                  type="danger"
                  link
                  :icon="Delete"
                  title="撤销授权"
                  @click="removePermission(perm)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-drawer>

    <!-- 分享对话框 -->
    <ShareDialog v-model="shareDialogVisible" :template-id="shareTemplateId" mode="manage" />

    <!-- 移动到文件夹对话框 -->
    <FolderSelectDialog
      v-model="moveDialog.visible"
      title="移动报表"
      :folders="allFolders"
      @confirm="handleMoveConfirm"
    />

    <!-- 新建报表选择文件夹对话框 -->
    <FolderSelectDialog
      v-model="newReportFolderDialog.visible"
      title="选择存放位置"
      :folders="allFolders"
      @confirm="handleNewReportFolderConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search, Plus, Grid, List, Edit, View, Delete, MoreFilled,
  Clock, Lock, Document, ArrowDown, Hide, User, UserFilled, OfficeBuilding,
  Upload, Download, Share, FolderOpened
} from '@element-plus/icons-vue'
import { LuckReportApi, type ReportTemplate } from '@/api/report/lreport'
import ShareDialog from './ShareDialog.vue'
import FolderPanel from './FolderPanel.vue'
import FolderSelectDialog from './FolderSelectDialog.vue'
import { LreportFolderApi, buildFolderTree, type FolderNode } from '@/api/report/lreportFolder'
import { formatDate } from '@/utils/formatTime'
import { useUserStore } from '@/store/modules/user'
import { useDebounceFn } from '@vueuse/core'

const router = useRouter()
const userStore = useUserStore()

// ===================== 状态 =====================
const loading = ref(false)
const viewMode = ref<'card' | 'table'>('card')
const reportList = ref<ReportTemplate[]>([])

// 文件夹
const currentFolderId = ref<number | null>(null)
const folderPanelRef = ref()
const allFolders = ref<FolderNode[]>([])
const folderTree = computed(() => buildFolderTree(allFolders.value))

// 移动到文件夹对话框
const moveDialog = reactive({
  visible: false,
  targetFolderId: null as number | null,
  templateId: null as number | null
})

// 新建报表选择文件夹
const newReportFolderDialog = reactive({ visible: false })

function openMoveDialog(row: ReportTemplate) {
  moveDialog.templateId = row.id
  moveDialog.visible = true
}

async function handleMoveConfirm(folderId: number | null) {
  if (!moveDialog.templateId) return
  await LreportFolderApi.moveReport(moveDialog.templateId, folderId)
  ElMessage.success(folderId ? '已移动到文件夹' : '已移至根目录')
  await fetchList()
}

function openDesigner(path?: string) {
  if (!path) {
    // 新建报表：先选文件夹位置
    newReportFolderDialog.visible = true
    return
  }
  const route = router.resolve({ name: 'LuckReportDesigner', query: path ? { reportPath: path } : {} })
  window.open(route.href, '_blank')
}

async function handleNewReportFolderConfirm(folderId: number | null) {
  // 生成唯一 sessionKey，通过 URL 参数传给设计器，避免多标签冲突
  const sessionKey = `lreport_folder_${Date.now()}`
  if (folderId !== null) {
    localStorage.setItem(sessionKey, String(folderId))
  }
  const route = router.resolve({
    name: 'LuckReportDesigner',
    query: folderId !== null ? { folderKey: sessionKey } : {}
  })
  window.open(route.href, '_blank')
}

// 切换文件夹时重新过滤
watch(currentFolderId, () => fetchList())

// 多选（表格视图）
const selectedIds = ref<number[]>([])
const batchExporting = ref(false)

// 导入
const importFileRef = ref<HTMLInputElement>()

const queryParams = reactive({
  keyword: '',
  visibility: '',
  mine: ''
})

const stats = computed(() => ({
  total: reportList.value.length,
  mine: reportList.value.filter(r => r.creator === userStore.getUser.id?.toString()).length,
  public: reportList.value.filter(r => r.visibility === 'public').length,
  private: reportList.value.filter(r => r.visibility === 'private').length
}))

// 版本历史
const versionDrawer = reactive({
  visible: false,
  templateId: null as number | null,
  templateName: '',
  versions: [] as any[]
})

// 权限管理
const permDrawer = reactive({
  visible: false,
  templateId: null as number | null,
  reportName: '',
  loading: false,
  perms: [] as any[]
})

const permForm = reactive({
  subjectType: 'user',
  subjectId: null as number | null,
  subjectOptions: [] as any[],
  permission: 'view'
})

// ===================== 数据加载 =====================
async function fetchList() {
  loading.value = true
  try {
    const all = await LuckReportApi.getReportList(queryParams) || []
    reportList.value = currentFolderId.value === null
      ? all
      : all.filter((r: any) => r.folderId === currentFolderId.value)
  } catch {
    ElMessage.error('获取报表列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = useDebounceFn(fetchList, 300)

// ===================== 视图切换 =====================
function switchView(mode: 'card' | 'table') {
  viewMode.value = mode
  selectedIds.value = []
}

// ===================== 导航 =====================
function openPreview(path: string) {
  const route = router.resolve({
    name: 'LuckReportPreview',
    query: { reportPath: path }
  })
  window.open(route.href, '_blank')
  // 埋点：找到对应报表 ID 记录访问
  const item = reportList.value.find(r => r.path === path)
  if (item) LuckReportApi.logAccess(item.id, 'preview').catch(() => {})
}

// ===================== 下拉操作 =====================
async function handleCommand(command: string, row: ReportTemplate) {
  switch (command) {
    case 'version':
      await openVersionDrawer(row)
      break
    case 'permission':
      await openPermDrawer(row)
      break
    case 'visibility':
      await toggleVisibility(row)
      break
    case 'share':
      openShareDialog(row)
      break
    case 'move':
      openMoveDialog(row)
      break
    case 'export':
      handleExport(row)
      break
    case 'delete':
      await handleDelete(row)
      break
  }
}

async function toggleVisibility(row: ReportTemplate) {
  const newVis = row.visibility === 'public' ? 'private' : 'public'
  await LuckReportApi.updateVisibility(row.id, newVis)
  ElMessage.success(`已设为${newVis === 'public' ? '公开' : '私有'}`)
  await fetchList()
}

async function handleDelete(row: ReportTemplate) {
  await ElMessageBox.confirm(
    `确认删除报表「${row.name}」？此操作不可恢复。`,
    '删除确认',
    { type: 'warning', confirmButtonText: '确认删除', confirmButtonClass: 'el-button--danger' }
  )
  await LuckReportApi.deleteReport(row.id)
  ElMessage.success('删除成功')
  await fetchList()
}

// ===================== 版本历史 =====================
async function openVersionDrawer(row: ReportTemplate) {
  versionDrawer.templateId = row.id
  versionDrawer.templateName = row.name
  versionDrawer.visible = true
  const list = await LuckReportApi.getVersionList(row.id)
  const maxVersion = Math.max(...list.map((v: any) => v.version))
  versionDrawer.versions = list.map((v: any) => ({
    ...v,
    isCurrent: v.version === maxVersion
  }))
}

function handleVersionPreview(v: any) {
  // 用虚拟路径 dbv:{templateId}:{version} 预览历史版本
  const route = router.resolve({
    name: 'LuckReportPreview',
    query: { reportPath: `dbv:${versionDrawer.templateId}:${v.version}` }
  })
  window.open(route.href, '_blank')
}

function handleVersionDownload(v: any) {
  LuckReportApi.exportTemplateVersion(
    versionDrawer.templateId!,
    v.version,
    versionDrawer.templateName
  )
}

async function handleRollback(version: any) {
  await ElMessageBox.confirm(
    `确认回滚到 v${version.version}？当前版本将保存为新版本历史。`,
    '回滚确认',
    { type: 'warning' }
  )
  await LuckReportApi.rollbackVersion(versionDrawer.templateId!, version.version)
  ElMessage.success(`已回滚到 v${version.version}`)
  const list = await LuckReportApi.getVersionList(versionDrawer.templateId!)
  const maxVersion = Math.max(...list.map((v: any) => v.version))
  versionDrawer.versions = list.map((v: any) => ({ ...v, isCurrent: v.version === maxVersion }))
  await fetchList()
}

// ===================== 权限管理 =====================
async function openPermDrawer(row: ReportTemplate) {
  permDrawer.templateId = row.id
  permDrawer.reportName = row.name
  permDrawer.visible = true
  permDrawer.loading = true
  try {
    permDrawer.perms = await LuckReportApi.getPermissions(row.id)
  } finally {
    permDrawer.loading = false
  }
}

async function searchSubjects(query: string) {
  permForm.subjectOptions = await LuckReportApi.searchSubjects(permForm.subjectType, query || '')
}

async function onPermSelectOpen(visible: boolean) {
  if (visible && permForm.subjectOptions.length === 0) {
    // 开启时预加载，让用户不用输入也能看到可选项
    permForm.subjectOptions = await LuckReportApi.searchSubjects(permForm.subjectType, '')
  }
}

async function addPermission() {
  if (!permForm.subjectId) return ElMessage.warning('请选择授权对象')
  await LuckReportApi.addPermission(permDrawer.templateId!, {
    subjectType: permForm.subjectType,
    subjectId: permForm.subjectId,
    permission: permForm.permission
  })
  ElMessage.success('授权成功')
  permForm.subjectId = null
  permForm.subjectOptions = []
  permDrawer.loading = true
  try {
    permDrawer.perms = await LuckReportApi.getPermissions(permDrawer.templateId!)
  } finally {
    permDrawer.loading = false
  }
}

async function updatePermission(perm: any, newPermission: string) {
  try {
    await LuckReportApi.updatePermission(permDrawer.templateId!, perm.id, newPermission)
    // 乐观更新，不用重新请求
    perm.permission = newPermission
  } catch {
    ElMessage.error('权限更新失败')
    permDrawer.perms = await LuckReportApi.getPermissions(permDrawer.templateId!)
  }
}

async function removePermission(perm: any) {
  await LuckReportApi.removePermission(permDrawer.templateId!, perm.id)
  ElMessage.success('已撤销授权')
  permDrawer.perms = await LuckReportApi.getPermissions(permDrawer.templateId!)
}

function subjectAvatarColor(type: string) {
  return { user: '#409eff', role: '#e6a23c', dept: '#67c23a' }[type] || '#909399'
}

// ===================== 工具 =====================
function formatTime(time: string) {
  if (!time) return '-'
  return formatDate(new Date(time).getTime())
}

// 分享
const shareDialogVisible = ref(false)
const shareTemplateId = ref<number | null>(null)

function openShareDialog(row: ReportTemplate) {
  shareTemplateId.value = row.id
  shareDialogVisible.value = true
}
function triggerImport() {
  importFileRef.value!.value = ''
  importFileRef.value!.click()
}

async function handleFileSelected(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return

  // 读取文件内容
  const xmlContent = await file.text()
  // 从文件名推断报表名（去掉扩展名）
  const reportName = file.name.replace(/\.(ureport\.xml|xml)$/i, '')

  // 检测同名冲突
  let conflict: any = null
  try {
    conflict = await LuckReportApi.checkImport(reportName)
  } catch {
    // 接口不存在时跳过冲突检测，直接新建
  }

  let strategy: 'create_new' | 'update' = 'create_new'

  if (conflict?.conflict) {
    try {
      await ElMessageBox.confirm(
        `已存在同名报表「${reportName}」（v${conflict.conflictVersion}），请选择导入策略：`,
        '同名冲突',
        {
          confirmButtonText: '覆盖更新',
          cancelButtonText: '另存为新报表',
          distinguishCancelAndClose: true,
          type: 'warning'
        }
      )
      strategy = 'update'
    } catch (action) {
      if (action === 'cancel') {
        strategy = 'create_new'
      } else {
        // 关闭弹框（×按钮），取消整个导入
        return
      }
    }
  }

  try {
    await LuckReportApi.importTemplate({ reportName, xmlContent, strategy })
    ElMessage.success(`报表「${reportName}」导入成功`)
    await fetchList()
  } catch {
    ElMessage.error('导入失败，请检查文件格式')
  }
}

// ===================== 导出 =====================
function handleExport(row: ReportTemplate) {
  LuckReportApi.exportTemplate(row.id, row.name)
}

// ===================== 批量导出 =====================
function handleSelectionChange(rows: ReportTemplate[]) {
  selectedIds.value = rows.map(r => r.id)
}

async function handleBatchExport() {
  if (selectedIds.value.length === 0) return
  batchExporting.value = true
  try {
    await LuckReportApi.batchExport(selectedIds.value)
    ElMessage.success(`已导出 ${selectedIds.value.length} 个报表`)
  } catch {
    ElMessage.error('批量导出失败')
  } finally {
    batchExporting.value = false
  }
}

onMounted(async () => {
  allFolders.value = await LreportFolderApi.list() || []
  await fetchList()

  // 从设计器 tab 切回时自动刷新列表
  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') fetchList()
  }
  document.addEventListener('visibilitychange', onVisibilityChange)
  onUnmounted(() => document.removeEventListener('visibilitychange', onVisibilityChange))
})
</script>

<style scoped lang="scss">
.lreport-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: #f5f6fa;
  min-height: 100%;
}

// ======== 两栏布局 ========
.lreport-body {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  flex: 1;
}

.folder-sidebar {
  width: 200px;
  flex-shrink: 0;
  border-radius: 8px;
  border: none;
  :deep(.el-card__body) { padding: 8px 0; }
}

.lreport-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
}

// ======== 统计卡片 ========
.lreport-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;

  .stat-card {
    border-radius: 8px;
    border: none;
    :deep(.el-card__body) { padding: 16px 20px; }
  }

  .stat-item {
    .stat-value {
      font-size: 28px;
      font-weight: 700;
      color: #303133;
      line-height: 1;
      margin-bottom: 6px;

      &.primary { color: #409eff; }
      &.success { color: #67c23a; }
      &.warning { color: #e6a23c; }
    }
    .stat-label {
      font-size: 13px;
      color: #909399;
    }
  }
}

// ======== 工具栏 ========
.toolbar-card {
  border-radius: 8px;
  border: none;
  :deep(.el-card__body) { padding: 12px 16px; }

  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;

    &-left {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1;
    }
    &-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  }

  .search-input { width: 240px; }
  .filter-select { width: 110px; }
  .view-toggle { margin-right: 4px; }
}

// ======== 卡片网格 ========
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

.report-card {
  background: #fff;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  position: relative;
  transition: all 0.2s ease;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.12);

    .report-actions-overlay { opacity: 1; }
    .thumb-table { transform: scale(1.05); }
  }

  .report-thumb {
    height: 140px;
    background: linear-gradient(145deg, #f0f4ff 0%, #e8f0fe 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;

    // 装饰圆形背景
    &::before {
      content: '';
      position: absolute;
      width: 160px;
      height: 160px;
      border-radius: 50%;
      background: rgba(51, 112, 255, 0.04);
      top: -30px;
      right: -30px;
    }

    .thumb-table {
      width: 110px;
      border: 1px solid rgba(51, 112, 255, 0.25);
      border-radius: 4px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(51, 112, 255, 0.1);
      background: #fff;
      transition: transform 0.2s;

      .thumb-header {
        display: flex;
        background: linear-gradient(90deg, #3370ff, #5b8fff);
        padding: 4px 5px;
        gap: 4px;

        .thumb-cell {
          height: 6px;
          border-radius: 2px;
          background: rgba(255,255,255,0.7);
          flex: 1;
          &.wide { flex: 2; }
        }
      }

      .thumb-row {
        display: flex;
        padding: 3px 5px;
        gap: 4px;
        border-bottom: 1px solid #f0f4ff;

        &:last-child { border-bottom: none; }

        .thumb-cell {
          height: 5px;
          border-radius: 2px;
          background: #c5d5ff;
          flex: 1;
          &.wide { flex: 2; }
        }
      }
    }

    .thumb-icon {
      font-size: 48px;
      color: #c0ccda;
      transition: opacity 0.2s;
    }
  }

  .report-actions-overlay {
    position: absolute;
    inset: 0;
    background: rgba(64, 158, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    opacity: 0;
    transition: opacity 0.2s;
  }

  .report-info {
    padding: 12px 14px 10px;

    .report-name {
      font-size: 14px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 8px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .report-meta {
      display: flex;
      gap: 6px;
      margin-bottom: 10px;

      .version-tag { font-family: monospace; }
    }

    .report-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .report-creator {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 12px;
        color: #909399;

        .creator-avatar {
          background: #409eff;
          font-size: 10px;
        }
      }

      .report-time {
        font-size: 11px;
        color: #c0c4cc;
      }
    }
  }

  .report-more {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255,255,255,0.9);
    opacity: 0;
    transition: opacity 0.2s;
    cursor: pointer;
    z-index: 10;

    &:hover { background: #fff; }
    .more-icon { font-size: 16px; color: #606266; }
  }

  &:hover .report-more { opacity: 1; }
}

// ======== 表格视图 ========
.table-card {
  border-radius: 8px;
  border: none;

  .table-name-cell {
    display: flex;
    align-items: center;
    gap: 8px;
    .table-doc-icon { color: #409eff; font-size: 16px; }
    .table-report-name { font-weight: 500; color: #303133; }
  }

  .table-creator {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: #606266;
  }

  .time-text { font-size: 12px; color: #909399; }

  .table-action-btns {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-wrap: nowrap;

    :deep(.el-dropdown) {
      display: inline-flex;
      align-items: center;
      // 补齐和 el-button link 相同的水平内边距
      .el-button {
        padding-left: 8px;
        padding-right: 8px;
      }
    }
  }

  :deep(.report-row:hover) { background: #f5f7ff !important; }
}

// ======== 版本历史 ========
// 去掉抽屉 body 默认 padding，改为在内容层控制
:deep(.el-drawer__body) {
  padding: 12px 16px;
}

.version-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.version-item {
  padding: 10px 12px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  transition: border-color 0.2s;

  &.current { border-color: #409eff; background: #f0f7ff; }

  .version-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;

    .version-tag-wrap { display: flex; gap: 6px; align-items: center; }

    .version-actions {
      display: flex;
      gap: 4px;
    }
  }

  .version-meta {
    font-size: 12px;
    color: #909399;
    .meta-divider { margin: 0 6px; }
  }

  .version-log {
    margin-top: 5px;
    font-size: 12px;
    color: #606266;
    padding: 4px 8px;
    background: rgba(0,0,0,0.03);
    border-radius: 4px;
  }
}

// ======== 权限管理 ========

// 消除 el-drawer 标题下方的 32px 默认间距
// el-drawer 通过 teleport 挂到 body，被挂出去的元素不携带 [data-v-xxx]，
// :deep() 无法穿透，必须用 :global() 写全局规则
:global(.perm-drawer .el-drawer__header) {
  margin-bottom: 0 !important;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

:global(.version-drawer .el-drawer__header) {
  margin-bottom: 0 !important;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.perm-drawer-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px 0 0;
}

.perm-report-info {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: #f0f7ff;
  border-radius: 6px;
  color: #1677ff;
  font-size: 13px;
  font-weight: 500;

  .el-icon { font-size: 15px; flex-shrink: 0; }
  .perm-report-name {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}

.perm-add-card {
  padding: 14px 16px;
  background: #f9fafb;
  border: 1px solid #ebeef5;
  border-radius: 8px;

  .perm-add-title {
    font-size: 13px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 10px;
  }

  .perm-add-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

.perm-list-section {
  flex: 1;

  .perm-list-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
  }

  .perm-list-title {
    font-size: 13px;
    font-weight: 600;
    color: #303133;
  }
}

.perm-table-wrap {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.perm-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  transition: background 0.15s;

  &:hover { background: #fafafa; }

  .perm-subject {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;

    .perm-subject-info {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }

    .perm-subject-name {
      font-size: 13px;
      font-weight: 500;
      color: #303133;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      max-width: 160px;
    }
  }

  .perm-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
}


// ======== 空状态 ========
.empty-state {
  grid-column: 1 / -1;
  padding: 60px 0;
  display: flex;
  justify-content: center;
}

// ======== 危险操作 ========
:deep(.danger-item) { color: #f56c6c !important; }
</style>
