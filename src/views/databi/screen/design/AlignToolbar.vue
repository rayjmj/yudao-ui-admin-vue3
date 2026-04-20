<template>
  <div class="align-toolbar">
    <span style="font-size:11px;color:rgba(255,255,255,0.5);margin-right:4px">对齐</span>
    <el-button-group>
      <el-button size="small" title="左对齐" @click="emit('align','left')">⊢</el-button>
      <el-button size="small" title="水平居中" @click="emit('align','centerH')">⊟</el-button>
      <el-button size="small" title="右对齐" @click="emit('align','right')">⊣</el-button>
      <el-button size="small" title="顶对齐" @click="emit('align','top')">⊤</el-button>
      <el-button size="small" title="垂直居中" @click="emit('align','centerV')">⊠</el-button>
      <el-button size="small" title="底对齐" @click="emit('align','bottom')">⊥</el-button>
    </el-button-group>
    <el-button-group style="margin-left:8px">
      <el-button size="small" title="水平等间距" @click="emit('distribute','horizontal')">⇿</el-button>
      <el-button size="small" title="垂直等间距" @click="emit('distribute','vertical')">↕</el-button>
    </el-button-group>
  </div>
</template>
<script setup lang="ts">
const emit = defineEmits(['align','distribute'])
</script>
<style scoped>
.align-toolbar { display:flex;align-items:center;padding:0 12px;height:36px;background:#1e1e38;border-bottom:1px solid #333;flex-shrink:0 }
</style>
