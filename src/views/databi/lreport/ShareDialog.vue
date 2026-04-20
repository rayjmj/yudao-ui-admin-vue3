<template>
  <el-drawer
    v-model="visible"
    title="分享链接管理"
    size="780px"
    :close-on-click-modal="false"
    direction="rtl"
    @close="handleClose"
  >
    <div class="share-drawer-body">
      <!-- 左侧：链接列表 -->
      <div class="share-panel share-panel-list">
        <div class="panel-header">
          <span class="panel-title">已创建的分享链接</span>
          <div class="panel-header-right">
            <span class="stat-text">
              共 <b>{{ shareList.length }}</b> 条
              <span class="stat-active">，有效 {{ activeCount }} 条</span>
              <span v-if="expiredCount > 0" class="stat-expired">，已过期 {{ expiredCount }} 条</span>
            </span>
            <el-button
              v-if="expiredCount > 0"
              type="danger" link size="small" :icon="Delete"
              @click="clearExpired"
            >
              清理过期
            </el-button>
          </div>
        </div>

        <div class="share-list" v-loading="listLoading">
          <!-- 有效链接 -->
          <template v-if="activeShares.length > 0">
            <div class="list-section-label">有效链接</div>
            <div v-for="share in activeShares" :key="share.id" class="share-item">
              <div class="share-item-header">
                <div class="share-item-meta">
                  <el-tag v-if="share.hasPassword" size="small" type="warning" effect="plain">
                    <el-icon><Lock /></el-icon> 有密码
                  </el-tag>
                  <!-- 本次会话创建的链接可以看到明文密码 -->
                  <span v-if="sessionPasswordMap[share.token]" class="session-password">
                    密码：<b>{{ sessionPasswordMap[share.token] }}</b>
                  </span>
                  <el-tag v-if="share.expireTime" size="small" type="info" effect="plain">
                    {{ formatExpire(share.expireTime) }} 过期
                  </el-tag>
                  <el-tag v-else size="small" type="success" effect="plain">永久有效</el-tag>
                  <span class="view-count">{{ share.viewCount }} 次查看</span>
                  <span class="create-time">{{ formatDate(new Date(share.createTime).getTime(), 'MM-DD HH:mm') }} 创建</span>
                </div>
                <el-button
                  type="danger" link size="small" :icon="Delete"
                  title="撤销此分享链接"
                  @click="handleDelete(share.id)"
                />
              </div>
              <div class="share-link-row">
                <el-input :value="buildShareUrl(share.token)" readonly size="small" class="share-link-input">
                  <template #append>
                    <el-button :icon="CopyDocument" @click="copyLink(share.token)">复制</el-button>
                  </template>
                </el-input>
              </div>
            </div>
          </template>

          <!-- 已过期链接 -->
          <template v-if="expiredShares.length > 0">
            <div class="list-section-label list-section-label--expired">已过期链接</div>
            <div v-for="share in expiredShares" :key="share.id" class="share-item share-item--expired">
              <div class="share-item-header">
                <div class="share-item-meta">
                  <el-tag size="small" type="danger" effect="plain">已过期</el-tag>
                  <el-tag v-if="share.hasPassword" size="small" type="info" effect="plain">
                    <el-icon><Lock /></el-icon> 有密码
                  </el-tag>
                  <span v-if="sessionPasswordMap[share.token]" class="session-password">
                    密码：<b>{{ sessionPasswordMap[share.token] }}</b>
                  </span>
                  <el-tag v-if="share.expireTime" size="small" effect="plain">
                    {{ formatExpire(share.expireTime) }}
                  </el-tag>
                  <span class="view-count">{{ share.viewCount }} 次查看</span>
                  <span class="create-time">{{ formatDate(new Date(share.createTime).getTime(), 'MM-DD HH:mm') }} 创建</span>
                </div>
                <el-button
                  type="danger" link size="small" :icon="Delete"
                  title="删除此链接"
                  @click="handleDelete(share.id)"
                />
              </div>
              <div class="share-link-row">
                <el-input :value="buildShareUrl(share.token)" readonly size="small" class="share-link-input" disabled>
                  <template #append>
                    <el-button :icon="CopyDocument" @click="copyLink(share.token)">复制</el-button>
                  </template>
                </el-input>
              </div>
            </div>
          </template>

          <el-empty
            v-if="!listLoading && shareList.length === 0"
            description="暂无分享链接，点击右侧生成第一条"
            :image-size="80"
          />

          <!-- 会话密码提示 -->
          <el-alert
            v-if="Object.keys(sessionPasswordMap).length > 0"
            type="warning"
            :closable="false"
            style="margin-top: 8px; flex-shrink: 0"
          >
            <template #default>
              <span style="font-size: 12px">本次创建的密码仅在此处可见，关闭后无法找回，请及时复制保存</span>
            </template>
          </el-alert>
        </div>
      </div>

      <!-- 分隔线 -->
      <el-divider direction="vertical" class="panel-divider" />

      <!-- 右侧：创建表单 -->
      <div class="share-panel share-panel-create">
        <div class="panel-header">
          <span class="panel-title">新建分享链接</span>
        </div>
        <el-form :model="form" label-position="top" class="share-form">
          <el-form-item label="访问密码">
            <el-input v-model="form.password" placeholder="不填则无需密码" show-password clearable />
          </el-form-item>
          <el-form-item label="有效期">
            <el-select v-model="expirePreset" class="!w-full" @change="handlePresetChange">
              <el-option label="永不过期" value="" />
              <el-option label="7 天" value="7" />
              <el-option label="30 天" value="30" />
              <el-option label="90 天" value="90" />
              <el-option label="自定义" value="custom" />
            </el-select>
            <el-date-picker
              v-if="expirePreset === 'custom'"
              v-model="form.expireTime"
              type="datetime"
              placeholder="选择过期时间"
              class="!w-full mt-2"
              value-format="YYYY-MM-DDTHH:mm:ss"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="creating" style="width: 100%" @click="handleCreate">
              生成链接
            </el-button>
          </el-form-item>
        </el-form>

        <el-alert type="info" :closable="false" class="create-tip">
          <template #default>
            <ul class="tip-list">
              <li>每次生成的链接独立存在，不会覆盖已有链接</li>
              <li>同一报表可以生成多条链接，分发给不同对象</li>
              <li>删除链接后，持有该链接的用户将无法访问</li>
            </ul>
          </template>
        </el-alert>
      </div>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Lock, Delete, CopyDocument } from '@element-plus/icons-vue'
import { LreportShareApi, type ShareRespVO } from '@/api/databi/lreportShare'
import { formatDate } from '@/utils/formatTime'

const props = defineProps<{
  templateId: number | null
  mode?: 'manage' | 'create'
}>()
const emit = defineEmits(['close'])

const visible = defineModel<boolean>({ default: false })

const form = reactive({ password: '', expireTime: '' })
const expirePreset = ref('')
const creating = ref(false)
const listLoading = ref(false)
const shareList = ref<ShareRespVO[]>([])

// 本次会话中创建的链接密码（token -> 明文密码），关闭抽屉后清除
const sessionPasswordMap = ref<Record<string, string>>({})

const activeShares = computed(() => shareList.value.filter(s => !s.expired))
const expiredShares = computed(() => shareList.value.filter(s => s.expired))
const activeCount = computed(() => activeShares.value.length)
const expiredCount = computed(() => expiredShares.value.length)

watch(visible, (val) => {
  if (val && props.templateId) loadShareList()
})

function handlePresetChange(val: string) {
  if (val === '' || val === 'custom') {
    form.expireTime = ''
  } else {
    const d = new Date()
    d.setDate(d.getDate() + parseInt(val))
    form.expireTime = d.toISOString().replace('Z', '')
  }
}

async function loadShareList() {
  if (!props.templateId) return
  listLoading.value = true
  try {
    shareList.value = await LreportShareApi.getShareList(props.templateId) || []
  } finally {
    listLoading.value = false
  }
}

async function handleCreate() {
  if (!props.templateId) return
  creating.value = true
  try {
    const pwd = form.password
    const newShare = await LreportShareApi.createShare(props.templateId, {
      password: pwd || undefined,
      expireTime: form.expireTime || undefined
    })
    // 本次会话内保存明文密码，供用户查看和复制
    if (pwd && newShare?.token) {
      sessionPasswordMap.value[newShare.token] = pwd
    }
    ElMessage.success('分享链接已创建')
    form.password = ''
    form.expireTime = ''
    expirePreset.value = ''
    await loadShareList()
  } finally {
    creating.value = false
  }
}

async function clearExpired() {
  await ElMessageBox.confirm(`确定清理全部 ${expiredCount.value} 条过期链接？`, '批量清理', {
    type: 'warning', confirmButtonText: '确认清理', confirmButtonClass: 'el-button--danger'
  })
  try {
    await Promise.all(expiredShares.value.map(s => LreportShareApi.deleteShare(s.id)))
    ElMessage.success('已清理过期链接')
    await loadShareList()
  } catch (e: any) {
    ElMessage.error(e?.message || '清理失败，请重试')
  }
}

async function handleDelete(shareId: number) {
  await ElMessageBox.confirm('确定删除此分享链接？删除后访问者将无法通过此链接查看报表。', '删除确认', {
    type: 'warning',
    confirmButtonText: '确认删除',
    confirmButtonClass: 'el-button--danger'
  })
  try {
    await LreportShareApi.deleteShare(shareId)
    ElMessage.success('已删除')
    await loadShareList()
  } catch (e: any) {
    ElMessage.error(e?.message || '删除失败，请重试')
  }
}

function buildShareUrl(token: string) {
  return `${window.location.origin}/share/lreport/${token}`
}

async function copyLink(token: string) {
  const url = buildShareUrl(token)
  const pwd = sessionPasswordMap.value[token]
  const text = pwd ? `链接：${url}\n密码：${pwd}` : url
  await navigator.clipboard.writeText(text)
  ElMessage.success(pwd ? '链接和密码已复制' : '链接已复制')
}

function formatExpire(time: string) {
  return formatDate(new Date(time).getTime(), 'MM-DD HH:mm')
}

function handleClose() {
  shareList.value = []
  sessionPasswordMap.value = {}
}
</script>

<style scoped lang="scss">
.share-drawer-body {
  display: flex;
  height: 100%;
  gap: 0;
  overflow: hidden;
}

.panel-divider {
  height: auto;
  margin: 0;
  flex-shrink: 0;
}

.share-panel {
  display: flex;
  padding: 0 20px;
  overflow: hidden;
  flex-direction: column;

  &-list {
    flex: 1;
    min-width: 0;
  }

  &-create {
    width: 240px;
    flex-shrink: 0;
  }
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
  flex-shrink: 0;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.panel-header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat-text {
  font-size: 12px;
  color: #606266;
}

.stat-active {
  color: #67c23a;
}

.stat-expired {
  color: #f56c6c;
}

// ===== 链接列表 =====
.share-list {
  display: flex;
  overflow-y: auto;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  padding-right: 2px;
}

.list-section-label {
  margin-top: 4px;
  margin-bottom: 2px;
  padding: 2px 6px;
  font-size: 11px;
  font-weight: 600;
  color: #67c23a;
  text-transform: uppercase;
  letter-spacing: 0.5px;

  &--expired {
    color: #f56c6c;
  }
}

.share-item {
  display: flex;
  padding: 10px 12px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  flex-direction: column;
  gap: 8px;

  &:hover {
    background: #fafcff;
    border-color: #d0e3ff;
  }

  &--expired {
    background: #fafafa;
    opacity: 0.75;

    &:hover {
      background: #fdf5f5;
      border-color: #fbc4c4;
    }
  }
}

.share-item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.share-item-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;

  .view-count {
    margin-left: 2px;
    font-size: 12px;
    color: #909399;
  }

  .create-time {
    font-size: 11px;
    color: #c0c4cc;
  }

  .session-password {
    padding: 1px 6px;
    font-size: 12px;
    color: #b45309;
    background: #fef3c7;
    border: 1px solid #fcd34d;
    border-radius: 4px;

    b {
      font-family: monospace;
      letter-spacing: 0.5px;
    }
  }
}

.share-link-row {
  :deep(.el-input-group__append) {
    padding: 0 10px;
    cursor: pointer;
  }
}

// ===== 创建表单 =====
.share-form {
  :deep(.el-form-item__label) {
    font-size: 13px;
    color: #606266;
  }

  :deep(.el-form-item) {
    margin-bottom: 16px;
  }
}

.create-tip {
  margin-top: 8px;

  .tip-list {
    margin: 0;
    padding-left: 16px;
    font-size: 12px;
    color: #606266;
    line-height: 1.8;
  }
}
</style>
