<template>
  <el-form label-width="72px" size="small" class="style-editor">

    <!-- ─── 容器样式 ─── -->
    <div class="prop-group">
      <div class="group-title">容器</div>
      <el-form-item label="背景色">
        <el-color-picker :model-value="s.bgColor || 'rgba(255,255,255,0)'" show-alpha @change="u({ bgColor: $event })" />
        <el-button link size="small" style="margin-left:6px" @click="u({ bgColor: 'transparent' })">透明</el-button>
      </el-form-item>
      <el-form-item label="圆角">
        <el-slider :model-value="s.borderRadius ?? 6" :min="0" :max="24" show-input :input-size="'small'" @update:model-value="u({ borderRadius: $event })" />
      </el-form-item>
      <el-form-item label="内边距">
        <el-slider :model-value="s.padding ?? 8" :min="0" :max="32" show-input :input-size="'small'" @update:model-value="u({ padding: $event })" />
      </el-form-item>
      <el-form-item label="阴影">
        <el-select :model-value="s.shadow || 'none'" style="width:100%" @change="u({ shadow: $event })">
          <el-option value="none" label="无" />
          <el-option value="0 1px 4px rgba(0,0,0,.08)" label="轻微" />
          <el-option value="0 2px 12px rgba(0,0,0,.12)" label="中等" />
          <el-option value="0 4px 24px rgba(0,0,0,.18)" label="明显" />
        </el-select>
      </el-form-item>
      <el-form-item label="边框">
        <el-switch :model-value="!!s.borderWidth" @update:model-value="u({ borderWidth: $event ? 1 : 0 })" />
        <template v-if="s.borderWidth">
          <el-input-number :model-value="s.borderWidth ?? 1" :min="1" :max="4" size="small" style="width:60px;margin-left:8px" @change="u({ borderWidth: $event })" />
          <el-color-picker :model-value="s.borderColor || '#e8e8e8'" size="small" style="margin-left:6px" @change="u({ borderColor: $event })" />
        </template>
      </el-form-item>
    </div>

    <!-- ─── 标题 ─── -->
    <div class="prop-group">
      <div class="group-title">标题</div>
      <el-form-item label="显示标题">
        <el-switch :model-value="s.titleShow !== false" @update:model-value="u({ titleShow: $event })" />
      </el-form-item>
      <template v-if="s.titleShow !== false">
        <el-form-item label="字号">
          <el-input-number :model-value="s.titleFontSize ?? 14" :min="10" :max="32" size="small" @change="u({ titleFontSize: $event })" />
        </el-form-item>
        <el-form-item label="颜色">
          <el-color-picker :model-value="s.titleColor || '#303133'" @change="u({ titleColor: $event })" />
        </el-form-item>
        <el-form-item label="对齐">
          <el-radio-group :model-value="s.titleAlign || 'left'" size="small" @update:model-value="u({ titleAlign: $event })">
            <el-radio-button value="left">左</el-radio-button>
            <el-radio-button value="center">中</el-radio-button>
            <el-radio-button value="right">右</el-radio-button>
          </el-radio-group>
        </el-form-item>
      </template>
    </div>

    <!-- ─── 颜色/主题（图表类） ─── -->
    <div class="prop-group" v-if="isChart">
      <div class="group-title">配色</div>
      <el-form-item label="方案">
        <el-select :model-value="s.colorScheme || 'default'" style="width:100%" @change="u({ colorScheme: $event })">
          <el-option value="default" label="默认蓝绿" />
          <el-option value="vintage" label="复古暖色" />
          <el-option value="macarons" label="马卡龙" />
          <el-option value="infographic" label="信息图" />
          <el-option value="shine" label="闪耀" />
          <el-option value="roma" label="罗马" />
          <el-option value="business" label="商务蓝" />
          <el-option value="fresh" label="清新绿" />
        </el-select>
      </el-form-item>
    </div>

    <!-- ─── 图例（图表类） ─── -->
    <div class="prop-group" v-if="isChart">
      <div class="group-title">图例</div>
      <el-form-item label="显示">
        <el-switch :model-value="s.legendShow !== false" @update:model-value="u({ legendShow: $event })" />
      </el-form-item>
      <el-form-item v-if="s.legendShow !== false" label="位置">
        <el-select :model-value="s.legendPosition || 'bottom'" style="width:100%" @change="u({ legendPosition: $event })">
          <el-option value="top" label="顶部" />
          <el-option value="bottom" label="底部" />
          <el-option value="left" label="左侧" />
          <el-option value="right" label="右侧" />
        </el-select>
      </el-form-item>
    </div>

    <!-- ─── 数据展示（图表类） ─── -->
    <div class="prop-group" v-if="isChart">
      <div class="group-title">数据展示</div>
      <el-form-item label="Tooltip">
        <el-switch :model-value="s.tooltipShow !== false" @update:model-value="u({ tooltipShow: $event })" />
      </el-form-item>
      <el-form-item label="缩放条">
        <el-switch :model-value="!!s.datazoom" @update:model-value="u({ datazoom: $event })" />
      </el-form-item>
      <el-form-item label="千分符">
        <el-switch :model-value="s.thousandSep !== false" @update:model-value="u({ thousandSep: $event })" />
      </el-form-item>
      <el-form-item label="小数位">
        <el-input-number :model-value="s.decimals ?? 0" :min="0" :max="6" size="small" @change="u({ decimals: $event })" />
      </el-form-item>
      <el-form-item label="空值处理">
        <el-select :model-value="s.nullHandling || 'zero'" size="small" style="width:100%" @change="u({ nullHandling: $event })">
          <el-option value="zero" label="补零" />
          <el-option value="ignore" label="跳过" />
          <el-option value="show" label="显示 null" />
        </el-select>
      </el-form-item>
    </div>

    <!-- ─── 文本样式 ─── -->
    <div class="prop-group" v-if="isText">
      <div class="group-title">文字</div>
      <el-form-item label="字号">
        <el-input-number :model-value="(widget?.extra as any)?.fontSize ?? 14" :min="10" :max="72" size="small" @change="$emit('updateExtra', { fontSize: $event })" />
      </el-form-item>
      <el-form-item label="颜色">
        <el-color-picker :model-value="(widget?.extra as any)?.fontColor || '#303133'" @change="$emit('updateExtra', { fontColor: $event })" />
      </el-form-item>
      <el-form-item label="粗细">
        <el-select :model-value="(widget?.extra as any)?.fontWeight || 'normal'" size="small" style="width:100%" @change="$emit('updateExtra', { fontWeight: $event })">
          <el-option value="normal" label="正常" /><el-option value="bold" label="加粗" /><el-option value="lighter" label="细" />
        </el-select>
      </el-form-item>
      <el-form-item label="对齐">
        <el-radio-group :model-value="(widget?.extra as any)?.textAlign || 'left'" size="small" @update:model-value="$emit('updateExtra', { textAlign: $event })">
          <el-radio-button value="left">左</el-radio-button><el-radio-button value="center">中</el-radio-button><el-radio-button value="right">右</el-radio-button>
        </el-radio-group>
      </el-form-item>
    </div>

  </el-form>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { isChartWidgetType } from '@/views/databi/components/widgetTypes'
import type { DashboardWidget, StyleConfig } from '@/databi-core/types'

const props = defineProps<{
  widgetType: string
  styleConfig: StyleConfig
  styleProps?: string[]
  widget?: DashboardWidget
}>()

const emit = defineEmits<{ update: [patch: Partial<StyleConfig>]; updateExtra: [patch: Record<string, any>] }>()

const s = computed(() => props.styleConfig)
const isChart = computed(() => isChartWidgetType(props.widgetType))
const isText = computed(() => ['text', 'text-marquee', 'rich-text'].includes(props.widgetType))

function u(patch: Partial<StyleConfig>) { emit('update', patch) }
</script>

<style scoped lang="scss">
.style-editor { padding: 4px 0; }

.prop-group {
  margin-bottom: 14px;

  .group-title {
    font-size: 11px;
    font-weight: 700;
    color: #909399;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 8px;
    padding-left: 8px;
    border-left: 3px solid #5470c6;
  }
}

:deep(.el-form-item) {
  margin-bottom: 8px;
  .el-form-item__label { font-size: 12px; color: #606266; }
}

:deep(.el-slider) { width: 100%; }
</style>
