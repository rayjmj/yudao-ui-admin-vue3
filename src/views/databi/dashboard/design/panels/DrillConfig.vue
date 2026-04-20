<template>
  <div class="drill-config">
    <div class="section-title">钻取配置</div>

    <el-form label-width="80px" size="small">
      <el-form-item label="开启钻取">
        <el-switch
          :model-value="widget.style.enableDrill"
          @update:model-value="emit('updateStyle', { enableDrill: $event })"
        />
      </el-form-item>

      <template v-if="widget.style.enableDrill">
        <el-form-item label="钻取层级">
          <div class="drill-fields">
            <draggable
              v-model="drillFields"
              item-key="index"
              handle=".drill-handle"
              animation="150"
              @change="onFieldsChange"
            >
              <template #item="{ index }">
                <div class="drill-field-row">
                  <span class="drill-handle">⠿</span>
                  <el-input
                    v-model="drillFields[index]"
                    placeholder="字段名"
                    size="small"
                    style="flex:1"
                    @change="onFieldsChange"
                  />
                  <el-button link type="danger" :icon="Delete" @click="removeField(index)" />
                </div>
              </template>
            </draggable>
            <el-button size="small" @click="addField" style="width:100%;margin-top:4px">
              + 添加钻取层级
            </el-button>
          </div>
        </el-form-item>
      </template>
    </el-form>

    <el-alert
      v-if="widget.style.enableDrill"
      type="info"
      :closable="false"
      size="small"
      title="点击图表数据点时，按层级顺序依次下钻到下一个维度字段"
      style="margin-top:8px"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Delete } from '@element-plus/icons-vue'
import type { DashboardWidget, StyleConfig } from '@/databi-core/types'

// @ts-ignore
import { VueDraggable as draggable } from 'vue-draggable-plus'

const props = defineProps<{ widget: DashboardWidget }>()
const emit = defineEmits<{
  update: [patch: Partial<DashboardWidget>]
  updateStyle: [patch: Partial<StyleConfig>]
}>()

const drillFields = ref<string[]>([...props.widget.style.drillFields || []])

watch(() => props.widget.style.drillFields, (v) => { drillFields.value = [...(v || [])] })

function addField() { drillFields.value.push('') }
function removeField(i: number) { drillFields.value.splice(i, 1); onFieldsChange() }
function onFieldsChange() {
  emit('updateStyle', { drillFields: [...drillFields.value] })
}
</script>

<style scoped>
.drill-config { padding: 4px 0; }

.section-title {
  margin-bottom: 12px;
  font-size: 12px;
  font-weight: 600;
  color: #909399;
}

.drill-field-row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 4px;
}

.drill-handle {
  color: #c0c4cc;
  cursor: grab;
  flex-shrink: 0;
}
</style>
