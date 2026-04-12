<template>
  <el-scrollbar height="calc(100vh - 88px - 40px - 50px)">
    <el-row>
      <!-- 基本信息 -->
      <el-col :span="24" class="card-box" shadow="hover">
        <el-card>
          <el-descriptions :title="t('infra.redis.baseInfo')" :column="6" border>
            <el-descriptions-item :label="t('infra.redis.redisVersion')">
              {{ cache?.info?.redis_version }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('infra.redis.runMode')">
              {{ cache?.info?.redis_mode == 'standalone' ? t('infra.redis.runModeStandalone') : t('infra.redis.runModeCluster') }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('infra.redis.port')">
              {{ cache?.info?.tcp_port }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('infra.redis.clientCount')">
              {{ cache?.info?.connected_clients }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('infra.redis.uptimeDays')">
              {{ cache?.info?.uptime_in_days }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('infra.redis.usedMemory')">
              {{ cache?.info?.used_memory_human }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('infra.redis.usedCpu')">
              {{ cache?.info ? parseFloat(cache?.info?.used_cpu_user_children).toFixed(2) : '' }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('infra.redis.maxMemory')">
              {{ cache?.info?.maxmemory_human }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('infra.redis.aofEnabled')">
              {{ cache?.info?.aof_enabled == '0' ? t('infra.redis.no') : t('infra.redis.yes') }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('infra.redis.rdbSuccess')">
              {{ cache?.info?.rdb_last_bgsave_status }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('infra.redis.keyCount')">
              {{ cache?.dbSize }}
            </el-descriptions-item>
            <el-descriptions-item :label="t('infra.redis.networkInOut')">
              {{ cache?.info?.instantaneous_input_kbps }}kps/
              {{ cache?.info?.instantaneous_output_kbps }}kps
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
      <!-- 命令统计 -->
      <el-col :span="12" class="mt-3">
        <el-card :gutter="12" shadow="hover">
          <Echart :options="commandStatsRefChika" :height="420" />
        </el-card>
      </el-col>
      <!-- 内存使用量统计 -->
      <el-col :span="12" class="mt-3">
        <el-card class="ml-3" :gutter="12" shadow="hover">
          <Echart :options="usedmemoryEchartChika" :height="420" />
        </el-card>
      </el-col>
    </el-row>
  </el-scrollbar>
</template>
<script lang="ts" setup>
import * as RedisApi from '@/api/infra/redis'
import { RedisMonitorInfoVO } from '@/api/infra/redis/types'
const cache = ref<RedisMonitorInfoVO>()
const { t } = useI18n()

// 基本信息
const readRedisInfo = async () => {
  const data = await RedisApi.getCache()
  cache.value = data
}

// 内存使用情况
const usedmemoryEchartChika = reactive<any>({
  title: {
    text: t('infra.redis.memoryUsage'),
    left: 'center',
    show: true,
    textStyle: {
      fontSize: 20,
      color: '#e6c35c'
    }
  },
  toolbox: {
    show: false,
    feature: {
      restore: { show: true },
      saveAsImage: { show: true }
    }
  },
  series: [
    {
      name: t('infra.redis.peak'),
      type: 'gauge',
      min: 0,
      max: 100,
      splitNumber: 10,
      //这是指针的颜色
      color: '#F5C74E',
      radius: '85%',
      center: ['50%', '50%'],
      startAngle: 225,
      endAngle: -45,
      axisLine: {
        // 坐标轴线
        lineStyle: {
          // 属性lineStyle控制线条样式
          color: [
            [0.2, '#7FFF00'],
            [0.8, '#00FFFF'],
            [1, '#FF0000']
          ],
          //width: 6 外框的大小（环的宽度）
          width: 10
        }
      },
      axisTick: {
        // 坐标轴小标记
        //里面的线长是5（短线）
        length: 5, // 属性length控制线长
        lineStyle: {
          // 属性lineStyle控制线条样式
          color: '#76D9D7'
        }
      },
      splitLine: {
        // 分隔线
        length: 20, // 属性length控制线长
        lineStyle: {
          // 属性lineStyle（详见lineStyle）控制线条样式
          color: '#76D9D7'
        }
      },
      axisLabel: {
        color: '#76D9D7',
        distance: 15,
        fontSize: 15
      },
      pointer: {
        // 指针的大小
        width: 7,
        show: true
      },
      detail: {
        fontWeight: 'normal',
        fontSize: 15,
        color: '#FFFFFF',
        valueAnimation: true
      },
      progress: {
        show: true
      }
    }
  ]
})

// 指令使用情况
const commandStatsRefChika = reactive({
  title: {
    text: t('infra.redis.commandStats'),
    left: 'center'
  },
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b} : {c} ({d}%)'
  },
  legend: {
    type: 'scroll',
    orient: 'vertical',
    right: 30,
    top: 10,
    bottom: 20,
    data: [] as any[],
    textStyle: {
      color: '#a1a1a1'
    }
  },
  series: [
    {
      name: t('infra.redis.command'),
      type: 'pie',
      radius: [20, 120],
      center: ['40%', '60%'],
      data: [] as any[],
      roseType: 'radius',
      label: {
        show: true
      },
      emphasis: {
        label: {
          show: true
        },
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }
  ]
})

/** 加载数据 */
const getSummary = () => {
  // 初始化命令图表
  initCommandStatsChart()
  usedMemoryInstance()
}

/** 命令使用情况 */
const initCommandStatsChart = async () => {
  // 发起请求
  try {
    const data = await RedisApi.getCache()
    cache.value = data
    // 处理数据
    const commandStats = [] as any[]
    const nameList = [] as string[]
    data.commandStats.forEach((row) => {
      commandStats.push({
        name: row.command,
        value: row.calls
      })
      nameList.push(row.command)
    })
    commandStatsRefChika.legend.data = nameList
    commandStatsRefChika.series[0].data = commandStats
  } catch {}
}
const usedMemoryInstance = async () => {
  try {
    const data = await RedisApi.getCache()
    cache.value = data
    const info = data?.info
    if (!info) return

    const usedBytes = Number(info.used_memory) || 0
    let capBytes = Number(info.maxmemory) || 0
    if (!capBytes) {
      capBytes = Number(info.total_system_memory) || usedBytes || 1
    }
    const pct = capBytes > 0 ? Math.min(100, (usedBytes / capBytes) * 100) : 0
    const pctRounded = Math.round(pct * 10) / 10
    const human = info.used_memory_human || '--'

    usedmemoryEchartChika.series[0].detail = {
      show: true,
      offsetCenter: [0, '50%'],
      color: 'inherit',
      fontSize: 22,
      fontWeight: 'normal',
      valueAnimation: true,
      formatter: () => `${human} (${pctRounded}%)`
    }

    usedmemoryEchartChika.series[0].data = [
      {
        value: pctRounded,
        name: t('infra.redis.memoryConsumption')
      }
    ]
    usedmemoryEchartChika.tooltip = {
      formatter: `{b} <br/>{a} : ${human} (${pctRounded}%)`
    }
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  // 读取 redis 信息
  readRedisInfo()
  // 加载数据
  getSummary()
})
</script>
