<template>
  <div class="home-index">
    <!-- 顶部卡片：欢迎 + 天气 + 待办/今日会议数量 -->
    <el-card shadow="never" class="top-card home-first-card">
      <el-skeleton :loading="loading" animated>
        <el-row :gutter="16" align="middle">
          <el-col :xl="10" :lg="10" :md="12" :sm="24" :xs="24">
            <div class="flex items-center">
              <el-avatar :src="avatar" :size="64" class="mr-16px">
                <img v-if="avatar" :src="avatar" alt="" />
                <Icon v-else icon="ep:user-filled" :size="32" />
              </el-avatar>
              <div>
                <div class="text-18px font-500">
                  {{ t('workplace.welcome') }} {{ username }} {{ t('workplace.happyDay') }}
                </div>
                <div class="mt-8px text-14px text-gray-500 weather-row">
                  <template v-if="weather">
                    <Icon icon="ep:sunny" class="mr-4px" />
                    {{ weatherText }} {{ weather.temperature }}℃
                    <span v-if="weather.humidity != null" class="ml-8px">
                      {{ t('workplace.weatherHumidity') }} {{ weather.humidity }}%
                    </span>
                  </template>
                  <template v-else>
                    {{ t('workplace.weatherNoLocation') }}
                  </template>
                </div>
              </div>
            </div>
          </el-col>
          <el-col :xl="14" :lg="14" :md="12" :sm="24" :xs="24">
            <div class="h-64px flex items-center justify-end lt-sm:mt-12px flex-wrap gap-16px">
              <div class="stat-block cursor-pointer" @click="router.push('/bpm/task/todo')">
                <div class="text-14px text-gray-400 stat-block-label">{{ t('workplace.toDo') }}</div>
                <CountTo
                  class="text-20px font-600"
                  :start-val="0"
                  :end-val="todoTotal"
                  :duration="1200"
                />
                <Icon icon="ep:arrow-right" class="ml-4px text-14px" />
              </div>
              <el-divider direction="vertical" class="h-32px" />
              <div class="stat-block cursor-pointer" @click="router.push('/hr/meeting/booking')">
                <div class="text-14px text-gray-400 stat-block-label">{{ t('workplace.todayMeeting') }}</div>
                <CountTo
                  class="text-20px font-600"
                  :start-val="0"
                  :end-val="todayMeetingCount"
                  :duration="1200"
                />
                <Icon icon="ep:arrow-right" class="ml-4px text-14px" />
              </div>
            </div>
          </el-col>
        </el-row>
      </el-skeleton>
    </el-card>

    <!-- 快捷入口 -->
    <el-card shadow="never" class="mt-16px">
      <template #header>
        <span class="text-15px">{{ t('workplace.shortcutOperation') }}</span>
      </template>
      <el-skeleton :loading="loading" animated>
        <div class="shortcut-grid">
          <div
            v-for="item in shortcut"
            :key="item.url"
            class="shortcut-item"
            @click="handleShortcutClick(item.url)"
          >
            <Icon :icon="item.icon" :size="22" class="shortcut-icon" :style="{ color: item.color }" />
            <span class="shortcut-name">{{ item.name }}</span>
          </div>
        </div>
      </el-skeleton>
    </el-card>

    <!-- 底部：左侧公告、右侧新闻 -->
    <el-row class="mt-16px" :gutter="16">
      <el-col :xl="12" :lg="12" :md="24" :sm="24" :xs="24" class="mb-16px">
        <el-card shadow="never" :body-style="{ padding: '0 20px 10px 20px' }">
          <template #header>
            <div class="flex justify-between items-center">
              <span class="text-15px">{{ t('workplace.notice') }}</span>
              <el-link type="primary" :underline="false" @click="handleNoticeMore">
                {{ t('action.more') }}
              </el-link>
            </div>
          </template>
          <el-skeleton :loading="loading" animated>
            <div v-if="noticeList.length === 0" class="text-14px text-gray-400 py-24px text-center">
              {{ t('exception.noDataTitle') }}
            </div>
            <div v-else class="notice-list">
              <div
                v-for="item in noticeList"
                :key="item.id"
                class="list-item link-item"
                @click="handleNoticeClick(item.id)"
              >
                <div class="list-item-title text-14px">{{ item.title }}</div>
                <div class="list-item-meta text-12px">{{ formatTime(item.createTime, 'yyyy-MM-dd') }}</div>
              </div>
            </div>
          </el-skeleton>
        </el-card>
      </el-col>
      <el-col :xl="12" :lg="12" :md="24" :sm="24" :xs="24" class="mb-16px">
        <el-card shadow="never" :body-style="{ padding: '0 20px 10px 20px' }">
          <template #header>
            <div class="flex justify-between items-center">
              <span class="text-15px">{{ t('workplace.news') }}</span>
              <el-link type="primary" :underline="false" @click="handleNewsMore">
                {{ t('action.more') }}
              </el-link>
            </div>
          </template>
          <el-skeleton :loading="loading" animated>
            <div v-if="newsList.length === 0" class="text-14px text-gray-400 py-24px text-center">
              {{ t('exception.noDataTitle') }}
            </div>
            <div v-else class="notice-list">
              <div
                v-for="item in newsList"
                :key="item.id"
                class="list-item link-item"
                @click="handleNewsClick(item.id)"
              >
                <div class="list-item-title text-14px">{{ item.title }}</div>
                <div class="list-item-meta text-12px">
                  {{ item.createTime ? formatTime(item.createTime, 'yyyy-MM-dd') : '--' }}
                </div>
              </div>
            </div>
          </el-skeleton>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script lang="ts" setup>
import { formatTime } from '@/utils'
import { useUserStore } from '@/store/modules/user'
import { useRouter } from 'vue-router'
import { usePermissionStore } from '@/store/modules/permission'
import { useTranslateMenuTitle } from '@/hooks/web/useI18n'
import { pathResolve } from '@/utils/routerHelper'
import { getAnnouncementPage } from '@/api/hr/announcement'
import type { AnnouncementVO } from '@/api/hr/announcement'
import { getNewsPage } from '@/api/hr/news'
import type { NewsVO } from '@/api/hr/news'
import { getTaskTodoPage } from '@/api/bpm/task'
import { MeetingBookingApi } from '@/api/hr/meetingBooking'
import { getCurrentWeather, DEFAULT_LAT, DEFAULT_LON } from '@/api/weather'
import type { CurrentWeatherVO } from '@/api/weather'

defineOptions({ name: 'Index' })

const { t } = useI18n()
const router = useRouter()
const userStore = useUserStore()
const permissionStore = usePermissionStore()
const translateMenuTitle = useTranslateMenuTitle()

const loading = ref(true)
const avatar = computed(() => userStore.getUser?.avatar || '')
const username = computed(() => userStore.getUser?.nickname || '')

// 天气
const weather = ref<CurrentWeatherVO | null>(null)
const weatherText = computed(() => getWeatherText(weather.value?.weatherCode))

function getWeatherText(code?: number): string {
  if (code == null) return ''
  const key = `workplace.weather${code}` as const
  const text = t(key)
  return text !== key ? text : t('workplace.weatherDefault')
}

// 待办数量
const todoTotal = ref(0)
// 今日会议数量
const todayMeetingCount = ref(0)
// 公告列表（与 app 同一套：HR 公告）
const noticeList = ref<AnnouncementVO[]>([])
// 新闻列表
const newsList = ref<NewsVO[]>([])

// 快捷入口：从当前项目菜单生成，标题用 i18n 翻译
const SHORTCUT_COLORS = ['#1fdaca', '#ff6b6b', '#7c3aed', '#3fb27f', '#4daf1bc9', '#1a73e8', '#e18525', '#409EFF']
const HIDDEN_PATHS = ['/', '/user', '/redirect', '/dict', '/login', '/sso', '/codegen', '/job', '/social-login', '/agreement', '/dataease-entry', '/dataease-callback', '/cloud/share', '/403', '/404', '/500']

const shortcut = computed(() => {
  const routers = permissionStore.getRouters || []
  const list: { name: string; icon: string; url: string; color: string }[] = []
  for (let i = 0; i < routers.length && list.length < 12; i++) {
    const r = routers[i]
    if (r.meta?.hidden) continue
    const path = (r.path || '').replace(/\/$/, '') || '/'
    if (HIDDEN_PATHS.some((p) => path === p || path.startsWith(p + '/'))) continue
    const title = r.meta?.title as string | undefined
    if (!title) continue
    let url = (r.redirect as string) || path
    if (r.children?.length && !r.redirect) {
      const first = r.children[0]
      url = pathResolve(path, first.path || '')
    }
    if (url.startsWith('http')) continue
    if (!url.startsWith('/')) url = '/' + url
    list.push({
      name: translateMenuTitle(title),
      icon: (r.meta?.icon as string) || 'ep:link',
      url,
      color: SHORTCUT_COLORS[list.length % SHORTCUT_COLORS.length]
    })
  }
  return list
})

function loadWeather() {
  const useDefault = (lat: number, lon: number) => {
    getCurrentWeather(lat, lon).then((res) => {
      if (res) weather.value = res
    })
  }
  if (!navigator.geolocation) {
    useDefault(DEFAULT_LAT, DEFAULT_LON)
    return
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => useDefault(pos.coords.latitude, pos.coords.longitude),
    () => useDefault(DEFAULT_LAT, DEFAULT_LON),
    { timeout: 5000 }
  )
}

async function loadTodoTotal() {
  try {
    const res: any = await getTaskTodoPage({ pageNo: 1, pageSize: 1 })
    todoTotal.value = res?.total ?? 0
  } catch {
    todoTotal.value = 0
  }
}

function isToday(ts: number | string | Date): boolean {
  const d = new Date(ts)
  const today = new Date()
  return (
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
  )
}

async function loadTodayMeetingCount() {
  try {
    const res: any = await MeetingBookingApi.getMyPage({ pageNo: 1, pageSize: 100 })
    const list = res?.list ?? []
    todayMeetingCount.value = list.filter((item: any) => isToday(item.startTime)).length
  } catch {
    todayMeetingCount.value = 0
  }
}

async function loadNotice() {
  try {
    const res: any = await getAnnouncementPage({ pageNo: 1, pageSize: 5 })
    noticeList.value = res?.list ?? []
  } catch {
    noticeList.value = []
  }
}

async function loadNews() {
  try {
    const res: any = await getNewsPage({ pageNo: 1, pageSize: 5 })
    newsList.value = res?.list ?? []
  } catch {
    newsList.value = []
  }
}

function handleShortcutClick(url: string) {
  router.push(url)
}

function handleNoticeMore() {
  router.push('/hr/announcement/list')
}

function handleNoticeClick(id: number | undefined) {
  if (id != null) {
    router.push({
      path: '/hr/announcement/detail',
      query: { id: String(id), from: 'home' }
    })
  }
}

function handleNewsMore() {
  router.push('/hr/news/list')
}

function handleNewsClick(id: number | undefined) {
  if (id != null) {
    router.push({
      path: '/hr/news/detail',
      query: { id: String(id), from: 'home' }
    })
  }
}

onMounted(() => {
  loadWeather()
  Promise.all([loadTodoTotal(), loadTodayMeetingCount(), loadNotice(), loadNews()]).finally(
    () => (loading.value = false)
  )
})
</script>

<style lang="scss" scoped>
.home-index {

  .top-card.home-first-card {
    border-radius: 8px;
  }

  .top-card {
    .weather-row {
      display: flex;
      align-items: center;
    }
  }

  .stat-block {
    display: inline-flex;
    align-items: center;
    padding: 4px 8px;
    &:hover {
      color: var(--el-color-primary);
    }
  }

  .stat-block-label {
    margin-right: 5px;
  }

  .shortcut-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 12px 16px;
  }

  .shortcut-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 12px 8px;
    border-radius: 8px;
    cursor: pointer;
    transition: background 0.2s;
    &:hover {
      background: var(--el-fill-color-light);
    }
  }

  .shortcut-icon {
    flex-shrink: 0;
  }

  .shortcut-name {
    font-size: 13px;
    color: var(--el-text-color-regular);
    text-align: center;
    white-space: nowrap;
  }

  .notice-list {
    .list-item {
      padding: 12px 0;
      border-bottom: 1px solid var(--el-border-color-lighter);
      &:last-child {
        border-bottom: none;
      }
    }

    .link-item {
      cursor: pointer;
      border-radius: 6px;
      padding: 12px 10px;
      margin: 0 -10px;
      transition: background 0.2s, color 0.2s;
      &:hover {
        background: var(--el-fill-color-light);
        .list-item-title {
          color: var(--el-color-primary);
        }
      }
    }

    .list-item-title {
      font-weight: 500;
      color: var(--el-text-color-primary);
      transition: color 0.2s;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .list-item-meta {
      color: var(--el-text-color-secondary);
      margin-top: 4px;
    }
  }
}
</style>
