<template>
  <div class="dashboard-viewer">
    <!-- 搜索区域 -->
    <ContentWrap>
      <div class="flex items-center justify-between mb-16px">
        <div class="flex items-center gap-16px">
          <el-input
            v-model="searchText"
            placeholder="搜索报表..."
            clearable
            class="!w-240px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <Icon icon="ep:search" />
            </template>
          </el-input>
          <el-select
            v-model="selectedFolderId"
            placeholder="全部文件夹"
            clearable
            class="!w-180px"
            @change="handleSearch"
          >
            <el-option label="全部" :value="undefined" />
            <el-option
              v-for="folder in folderTree"
              :key="folder.id"
              :label="folder.name"
              :value="folder.id"
            />
          </el-select>
        </div>
      </div>
    </ContentWrap>

    <!-- 卡片网格 -->
    <ContentWrap>
      <div v-loading="loading">
        <el-empty v-if="!loading && list.length === 0" description="暂无可查看的报表" />
        <el-row :gutter="16" v-else>
          <el-col
            v-for="item in list"
            :key="item.id"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
            :xl="4"
          >
            <el-card
              shadow="hover"
              :body-style="{ padding: '0' }"
              class="dashboard-card mb-16px cursor-pointer"
              @click="handleView(item)"
            >
              <div class="card-cover">
                <el-image
                  :src="item.coverUrl || defaultCover"
                  fit="cover"
                  class="w-full h-180px"
                >
                  <template #error>
                    <div class="w-full h-180px flex items-center justify-center bg-gray-100">
                      <Icon icon="ep:data-board" :size="48" color="#c0c4cc" />
                    </div>
                  </template>
                </el-image>
                <FavoriteButton
                  class="favorite-btn"
                  :resourceType="4"
                  :resourceId="item.id!"
                  :favorited="isFavorited(item.id!)"
                  @update:favorited="(val) => handleFavoriteChange(item.id!, val)"
                />
              </div>
              <div class="p-12px">
                <div class="text-14px font-bold truncate" :title="item.name">{{ item.name }}</div>
                <div class="text-12px text-gray-400 mt-4px">
                  {{ formatDate(item.createTime) }}
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
        <!-- 分页 -->
        <Pagination
          :total="total"
          v-model:page="queryParams.pageNo"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </div>
    </ContentWrap>
  </div>
</template>

<script lang="ts" setup>
import { DashboardApi, DashboardVO } from '@/api/databi/dashboard'
import { FolderApi, FolderVO } from '@/api/databi/folder'
import { FavoriteApi } from '@/api/databi/favorite'
import { formatDate } from '@/utils/formatTime'
import FavoriteButton from '../../components/FavoriteButton.vue'

defineOptions({ name: 'DatabiViewerDashboard' })

const router = useRouter()

const loading = ref(true)
const list = ref<DashboardVO[]>([])
const total = ref(0)
const searchText = ref('')
const selectedFolderId = ref<number | undefined>(undefined)
const folderTree = ref<FolderVO[]>([])
const favoriteIds = ref<Set<number>>(new Set())

const defaultCover = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22300%22%20height%3D%22180%22%3E%3Crect%20fill%3D%22%23f0f2f5%22%20width%3D%22300%22%20height%3D%22180%22%2F%3E%3C%2Fsvg%3E'

const queryParams = reactive({
  pageNo: 1,
  pageSize: 12,
  name: undefined as string | undefined,
  folderId: undefined as number | undefined,
  status: 'published' as string // 只查已发布
})

/** 获取列表 */
const getList = async () => {
  loading.value = true
  try {
    queryParams.name = searchText.value || undefined
    queryParams.folderId = selectedFolderId.value
    const data = await DashboardApi.getDashboardPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索 */
const handleSearch = () => {
  queryParams.pageNo = 1
  getList()
}

/** 查看仪表盘 */
const handleView = (item: DashboardVO) => {
  router.push({ path: '/databi/viewer/dashboard/view', query: { id: item.id } })
}

/** 加载文件夹树 */
const loadFolderTree = async () => {
  try {
    folderTree.value = await FolderApi.getFolderTree(4)
  } catch {}
}

/** 加载收藏列表 */
const loadFavorites = async () => {
  try {
    const list = await FavoriteApi.getFavoriteList()
    favoriteIds.value = new Set(list.map((f) => f.resourceId))
  } catch {}
}

const isFavorited = (id: number) => favoriteIds.value.has(id)

const handleFavoriteChange = (id: number, favorited: boolean) => {
  if (favorited) {
    favoriteIds.value.add(id)
  } else {
    favoriteIds.value.delete(id)
  }
}

onMounted(() => {
  getList()
  loadFolderTree()
  loadFavorites()
})
</script>

<style lang="scss" scoped>
.dashboard-card {
  transition: transform 0.2s;
  overflow: hidden;
  border-radius: 8px;

  &:hover {
    transform: translateY(-4px);
  }

  .card-cover {
    position: relative;

    .favorite-btn {
      position: absolute;
      top: 8px;
      right: 8px;
      z-index: 1;
    }
  }
}
</style>
