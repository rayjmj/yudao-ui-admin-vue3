<template>
  <div class="property-panel" v-if="component">
    <div class="panel-header">
      <span class="panel-title">{{ component.title || '组件属性' }}</span>
      <el-button text type="danger" size="small" @click="emit('delete', component.id)">
        <Icon icon="ep:delete" :size="14" />
      </el-button>
    </div>
    <el-tabs v-model="activeTab" size="small" class="property-tabs">
      <!-- 属性配置 -->
      <el-tab-pane label="属性" name="props">
        <el-scrollbar class="tab-scroll">
          <el-form label-position="top" size="small" class="prop-form">
            <!-- 位置和尺寸 -->
            <div class="section-title">位置和尺寸</div>
            <el-row :gutter="8">
              <el-col :span="12">
                <el-form-item label="X">
                  <el-input-number v-model="local.posX" :controls="false" @change="emitUpdate" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="Y">
                  <el-input-number v-model="local.posY" :controls="false" @change="emitUpdate" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="8">
              <el-col :span="12">
                <el-form-item label="宽">
                  <el-input-number v-model="local.width" :min="20" :controls="false" @change="emitUpdate" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="高">
                  <el-input-number v-model="local.height" :min="20" :controls="false" @change="emitUpdate" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="8">
              <el-col :span="12">
                <el-form-item label="旋转角度">
                  <el-input-number v-model="local.rotation" :min="0" :max="360" :controls="false" @change="emitUpdate" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="层级">
                  <el-input-number v-model="local.zIndex" :min="0" :controls="false" @change="emitUpdate" />
                </el-form-item>
              </el-col>
            </el-row>

            <!-- 组件类型特定配置 -->
            <div class="section-title">组件配置</div>

            <!-- 图表 -->
            <template v-if="isChart">
              <el-form-item label="标题">
                <el-input v-model="local.title" @input="emitUpdate" />
              </el-form-item>
              <el-form-item label="显示标题">
                <el-switch v-model="local.config.showTitle" @change="emitUpdate" />
              </el-form-item>
              <InlineChartEditor
                v-model="chartConfig"
                @change="handleChartConfigChange"
              />
            </template>

            <!-- 文本 -->
            <template v-else-if="component.componentType === 'text'">
              <el-form-item label="文本内容">
                <el-input v-model="local.config.content" type="textarea" :rows="4" @input="emitUpdate" />
              </el-form-item>
              <el-form-item label="字体大小">
                <el-input-number v-model="local.config.fontSize" :min="12" :max="120" @change="emitUpdate" />
              </el-form-item>
              <el-form-item label="字体颜色">
                <el-color-picker v-model="local.config.color" show-alpha @change="emitUpdate" />
              </el-form-item>
              <el-form-item label="字体">
                <el-select v-model="local.config.fontFamily" @change="emitUpdate">
                  <el-option label="微软雅黑" value="Microsoft YaHei" />
                  <el-option label="宋体" value="SimSun" />
                  <el-option label="黑体" value="SimHei" />
                  <el-option label="苹方" value="PingFang SC" />
                  <el-option label="Arial" value="Arial" />
                </el-select>
              </el-form-item>
              <el-form-item label="字体粗细">
                <el-select v-model="local.config.fontWeight" @change="emitUpdate">
                  <el-option label="正常" value="normal" />
                  <el-option label="加粗" value="bold" />
                  <el-option label="更粗" value="900" />
                </el-select>
              </el-form-item>
              <el-form-item label="文字对齐">
                <el-radio-group v-model="local.config.textAlign" @change="emitUpdate">
                  <el-radio-button value="left">左</el-radio-button>
                  <el-radio-button value="center">中</el-radio-button>
                  <el-radio-button value="right">右</el-radio-button>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="字间距">
                <el-input-number v-model="local.config.letterSpacing" :min="0" :max="20" @change="emitUpdate" />
              </el-form-item>
              <el-form-item label="行高">
                <el-input-number v-model="local.config.lineHeight" :min="1" :max="3" :step="0.1" :precision="1" @change="emitUpdate" />
              </el-form-item>
              <el-form-item label="滚动文字">
                <el-switch v-model="local.config.marquee" @change="emitUpdate" />
              </el-form-item>
              <el-form-item v-if="local.config.marquee" label="滚动速度">
                <el-slider v-model="local.config.speed" :min="10" :max="200" @change="emitUpdate" />
              </el-form-item>
            </template>

            <!-- 图片 -->
            <template v-else-if="component.componentType === 'image'">
              <el-form-item label="图片地址">
                <el-input v-model="local.config.imageUrl" placeholder="输入图片URL" @input="emitUpdate" />
              </el-form-item>
              <el-form-item label="填充方式">
                <el-select v-model="local.config.objectFit" @change="emitUpdate">
                  <el-option label="包含" value="contain" />
                  <el-option label="覆盖" value="cover" />
                  <el-option label="拉伸" value="fill" />
                  <el-option label="原始" value="none" />
                </el-select>
              </el-form-item>
              <el-form-item label="圆角">
                <el-input-number v-model="local.config.borderRadius" :min="0" :max="50" @change="emitUpdate" />
              </el-form-item>
              <el-form-item label="超链接">
                <el-input v-model="local.config.linkUrl" placeholder="点击跳转URL" @input="emitUpdate" />
              </el-form-item>
            </template>

            <!-- 视频 -->
            <template v-else-if="component.componentType === 'video'">
              <el-form-item label="视频地址">
                <el-input v-model="local.config.videoUrl" placeholder="输入视频URL" @input="emitUpdate" />
              </el-form-item>
              <el-form-item label="封面图">
                <el-input v-model="local.config.poster" placeholder="封面图URL" @input="emitUpdate" />
              </el-form-item>
              <el-form-item label="自动播放">
                <el-switch v-model="local.config.autoplay" @change="emitUpdate" />
              </el-form-item>
              <el-form-item label="循环播放">
                <el-switch v-model="local.config.loop" @change="emitUpdate" />
              </el-form-item>
              <el-form-item label="静音">
                <el-switch v-model="local.config.muted" @change="emitUpdate" />
              </el-form-item>
            </template>

            <!-- 嵌入网页 -->
            <template v-else-if="component.componentType === 'iframe'">
              <el-form-item label="网页地址">
                <el-input v-model="local.config.iframeUrl" placeholder="输入URL" @input="emitUpdate" />
              </el-form-item>
            </template>

            <!-- 筛选器 -->
            <template v-else-if="component.componentType === 'filter'">
              <el-form-item label="筛选类型">
                <el-select v-model="local.config.filterType" @change="emitUpdate">
                  <el-option label="下拉选择" value="select" />
                  <el-option label="日期" value="date" />
                  <el-option label="日期范围" value="dateRange" />
                  <el-option label="输入" value="input" />
                </el-select>
              </el-form-item>
              <el-form-item label="占位提示">
                <el-input v-model="local.config.placeholder" @input="emitUpdate" />
              </el-form-item>
              <el-form-item label="绑定字段">
                <el-input v-model="local.config.field" placeholder="参数名" @input="emitUpdate" />
              </el-form-item>
              <el-form-item v-if="local.config.filterType === 'select'" label="选项">
                <div v-for="(opt, idx) in (local.config.options || [])" :key="idx" class="option-row">
                  <el-input v-model="opt.label" placeholder="显示名" size="small" @input="emitUpdate" />
                  <el-input v-model="opt.value" placeholder="值" size="small" @input="emitUpdate" />
                  <el-button text type="danger" size="small" @click="removeFilterOption(idx)">
                    <Icon icon="ep:delete" />
                  </el-button>
                </div>
                <el-button size="small" class="mt-4px" @click="addFilterOption">
                  <Icon icon="ep:plus" class="mr-4px" />添加
                </el-button>
              </el-form-item>
            </template>

            <!-- 装饰 -->
            <template v-else-if="component.componentType === 'decoration'">
              <el-form-item label="装饰类型">
                <el-select v-model="local.config.decorationType" @change="emitUpdate">
                  <el-option label="实线边框" value="border-1" />
                  <el-option label="角标边框" value="border-2" />
                  <el-option label="科技边框" value="border-3" />
                  <el-option label="水平分割线" value="divider-h" />
                  <el-option label="垂直分割线" value="divider-v" />
                </el-select>
              </el-form-item>
              <el-form-item label="颜色">
                <el-color-picker v-model="local.config.color" show-alpha @change="emitUpdate" />
              </el-form-item>
              <el-form-item label="线宽">
                <el-input-number v-model="local.config.lineWidth" :min="1" :max="10" @change="emitUpdate" />
              </el-form-item>
            </template>

            <!-- Tab -->
            <template v-else-if="component.componentType === 'tab'">
              <el-form-item label="标签列表">
                <div v-for="(tab, idx) in (local.config.tabs || [])" :key="idx" class="option-row">
                  <el-input v-model="tab.label" placeholder="标签名" size="small" @input="emitUpdate" />
                  <el-input-number v-model="tab.chartId" :controls="false" placeholder="图表ID" size="small" @change="emitUpdate" />
                  <el-button text type="danger" size="small" @click="removeTab(idx)">
                    <Icon icon="ep:delete" />
                  </el-button>
                </div>
                <el-button size="small" class="mt-4px" @click="addTab">
                  <Icon icon="ep:plus" class="mr-4px" />添加标签
                </el-button>
              </el-form-item>
              <el-form-item label="自动轮播">
                <el-switch v-model="local.config.autoCarousel" @change="emitUpdate" />
              </el-form-item>
              <el-form-item v-if="local.config.autoCarousel" label="切换间隔(秒)">
                <el-input-number v-model="local.config.carouselInterval" :min="1" :max="60" @change="emitUpdate" />
              </el-form-item>
            </template>
          </el-form>
        </el-scrollbar>
      </el-tab-pane>

      <!-- 样式 -->
      <el-tab-pane label="样式" name="style">
        <el-scrollbar class="tab-scroll">
          <!-- Chart-type-specific style sections -->
          <template v-if="isChart">
            <el-collapse v-model="styleExpandedSections" class="style-collapse">
              <el-collapse-item v-if="styleProps.includes('basic-style')" title="基础样式" name="basic-style">
                <div class="style-section">
                  <div class="style-row">
                    <span>显示数据标签</span>
                    <el-switch v-model="chartStyleConfig.showLabel" size="small" @change="emitChartStyle" />
                  </div>
                  <div v-if="chartStyleConfig.showLabel" class="style-row">
                    <span>标签位置</span>
                    <el-select v-model="chartStyleConfig.labelPosition" size="small" class="style-select" @change="emitChartStyle">
                      <el-option label="顶部" value="top" />
                      <el-option label="内部" value="inside" />
                      <el-option label="外部" value="outside" />
                    </el-select>
                  </div>
                  <div class="style-row">
                    <span>平滑曲线</span>
                    <el-switch v-model="chartStyleConfig.smooth" size="small" @change="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>显示面积</span>
                    <el-switch v-model="chartStyleConfig.showArea" size="small" @change="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>柱宽(%)</span>
                    <el-slider v-model="chartStyleConfig.barWidth" :min="10" :max="100" size="small" class="style-slider" @change="emitChartStyle" />
                  </div>
                </div>
              </el-collapse-item>

              <el-collapse-item v-if="styleProps.includes('title')" title="标题" name="title">
                <div class="style-section">
                  <div class="style-row">
                    <span>显示标题</span>
                    <el-switch v-model="chartStyleConfig.showTitle" size="small" @change="emitChartStyle" />
                  </div>
                  <template v-if="chartStyleConfig.showTitle">
                    <el-input v-model="chartStyleConfig.titleText" size="small" placeholder="标题文字" @input="emitChartStyle" class="mt-4px" />
                    <div class="style-row mt-4px">
                      <span>字号</span>
                      <el-input-number v-model="chartStyleConfig.titleFontSize" :min="12" :max="36" size="small" :controls="false" class="style-num" @change="emitChartStyle" />
                    </div>
                    <div class="style-row">
                      <span>颜色</span>
                      <el-color-picker v-model="chartStyleConfig.titleColor" size="small" @change="emitChartStyle" />
                    </div>
                    <div class="style-row">
                      <span>对齐</span>
                      <el-radio-group v-model="chartStyleConfig.titleAlign" size="small" @change="emitChartStyle">
                        <el-radio-button value="left">左</el-radio-button>
                        <el-radio-button value="center">中</el-radio-button>
                        <el-radio-button value="right">右</el-radio-button>
                      </el-radio-group>
                    </div>
                    <div class="style-row">
                      <span>加粗</span>
                      <el-switch v-model="chartStyleConfig.titleBold" size="small" @change="emitChartStyle" />
                    </div>
                    <div class="style-row">
                      <span>斜体</span>
                      <el-switch v-model="chartStyleConfig.titleItalic" size="small" @change="emitChartStyle" />
                    </div>
                  </template>
                </div>
              </el-collapse-item>

              <el-collapse-item v-if="styleProps.includes('legend')" title="图例" name="legend">
                <div class="style-section">
                  <div class="style-row">
                    <span>显示图例</span>
                    <el-switch v-model="chartStyleConfig.showLegend" size="small" @change="emitChartStyle" />
                  </div>
                  <div v-if="chartStyleConfig.showLegend" class="style-row">
                    <span>位置</span>
                    <el-select v-model="chartStyleConfig.legendPosition" size="small" class="style-select" @change="emitChartStyle">
                      <el-option label="顶部" value="top" />
                      <el-option label="底部" value="bottom" />
                      <el-option label="左侧" value="left" />
                      <el-option label="右侧" value="right" />
                    </el-select>
                  </div>
                  <div v-if="chartStyleConfig.showLegend" class="style-row">
                    <span>字号</span>
                    <el-input-number v-model="chartStyleConfig.legendFontSize" :min="10" :max="18" size="small" :controls="false" class="style-num" @change="emitChartStyle" />
                  </div>
                  <div v-if="chartStyleConfig.showLegend" class="style-row">
                    <span>颜色</span>
                    <el-color-picker v-model="chartStyleConfig.legendColor" size="small" @change="emitChartStyle" />
                  </div>
                </div>
              </el-collapse-item>

              <el-collapse-item v-if="styleProps.includes('tooltip')" title="提示框" name="tooltip">
                <div class="style-section">
                  <div class="style-row">
                    <span>显示提示框</span>
                    <el-switch v-model="chartStyleConfig.showTooltip" size="small" @change="emitChartStyle" />
                  </div>
                  <div v-if="chartStyleConfig.showTooltip" class="style-row">
                    <span>背景色</span>
                    <el-color-picker v-model="chartStyleConfig.tooltipBgColor" show-alpha size="small" @change="emitChartStyle" />
                  </div>
                  <div v-if="chartStyleConfig.showTooltip" class="style-row">
                    <span>字体颜色</span>
                    <el-color-picker v-model="chartStyleConfig.tooltipFontColor" size="small" @change="emitChartStyle" />
                  </div>
                </div>
              </el-collapse-item>

              <el-collapse-item v-if="styleProps.includes('x-axis')" title="X轴" name="x-axis">
                <div class="style-section">
                  <div class="style-row">
                    <span>显示轴标签</span>
                    <el-switch v-model="chartStyleConfig.showXLabel" size="small" @change="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>标签旋转</span>
                    <el-select v-model="chartStyleConfig.xLabelRotate" size="small" class="style-select" @change="emitChartStyle">
                      <el-option label="水平" :value="0" />
                      <el-option label="倾斜" :value="30" />
                      <el-option label="垂直" :value="90" />
                    </el-select>
                  </div>
                  <div class="style-row">
                    <span>轴标题</span>
                    <el-input v-model="chartStyleConfig.xAxisName" size="small" class="style-input" @input="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>标签颜色</span>
                    <el-color-picker v-model="chartStyleConfig.xLabelColor" size="small" @change="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>轴线颜色</span>
                    <el-color-picker v-model="chartStyleConfig.xAxisLineColor" size="small" @change="emitChartStyle" />
                  </div>
                </div>
              </el-collapse-item>

              <el-collapse-item v-if="styleProps.includes('y-axis')" title="Y轴" name="y-axis">
                <div class="style-section">
                  <div class="style-row">
                    <span>显示轴标签</span>
                    <el-switch v-model="chartStyleConfig.showYLabel" size="small" @change="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>轴标题</span>
                    <el-input v-model="chartStyleConfig.yAxisName" size="small" class="style-input" @input="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>最小值</span>
                    <el-input v-model="chartStyleConfig.yMin" size="small" class="style-input" placeholder="自动" @input="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>最大值</span>
                    <el-input v-model="chartStyleConfig.yMax" size="small" class="style-input" placeholder="自动" @input="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>标签颜色</span>
                    <el-color-picker v-model="chartStyleConfig.yLabelColor" size="small" @change="emitChartStyle" />
                  </div>
                </div>
              </el-collapse-item>

              <el-collapse-item v-if="styleProps.includes('label')" title="数据标签" name="label">
                <div class="style-section">
                  <div class="style-row">
                    <span>显示标签</span>
                    <el-switch v-model="chartStyleConfig.showLabel" size="small" @change="emitChartStyle" />
                  </div>
                  <div v-if="chartStyleConfig.showLabel" class="style-row">
                    <span>显示内容</span>
                    <el-select v-model="chartStyleConfig.labelContent" size="small" class="style-select" @change="emitChartStyle">
                      <el-option label="数值" value="value" />
                      <el-option label="百分比" value="percent" />
                      <el-option label="名称" value="name" />
                      <el-option label="名称+数值" value="name_value" />
                    </el-select>
                  </div>
                  <div v-if="chartStyleConfig.showLabel" class="style-row">
                    <span>字号</span>
                    <el-input-number v-model="chartStyleConfig.labelFontSize" :min="10" :max="24" size="small" :controls="false" class="style-num" @change="emitChartStyle" />
                  </div>
                  <div v-if="chartStyleConfig.showLabel" class="style-row">
                    <span>颜色</span>
                    <el-color-picker v-model="chartStyleConfig.labelColor" size="small" @change="emitChartStyle" />
                  </div>
                </div>
              </el-collapse-item>

              <el-collapse-item v-if="styleProps.includes('color-scheme')" title="配色方案" name="color-scheme">
                <div class="style-section">
                  <div class="color-schemes">
                    <div
                      v-for="(scheme, idx) in colorSchemes"
                      :key="idx"
                      class="color-scheme"
                      :class="{ active: isActiveScheme(scheme) }"
                      @click="selectColorScheme(scheme)"
                    >
                      <span v-for="(c, ci) in scheme" :key="ci" class="color-dot" :style="{ background: c }"></span>
                    </div>
                  </div>
                </div>
              </el-collapse-item>

              <!-- Table-specific style sections -->
              <el-collapse-item v-if="styleProps.includes('table-header')" title="表头样式" name="table-header">
                <div class="style-section">
                  <div class="style-row">
                    <span>背景色</span>
                    <el-color-picker v-model="chartStyleConfig.tableHeaderBg" size="small" @change="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>字体颜色</span>
                    <el-color-picker v-model="chartStyleConfig.tableHeaderColor" size="small" @change="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>字号</span>
                    <el-input-number v-model="chartStyleConfig.tableHeaderFontSize" :min="12" :max="24" size="small" :controls="false" class="style-num" @change="emitChartStyle" />
                  </div>
                </div>
              </el-collapse-item>

              <el-collapse-item v-if="styleProps.includes('table-cell')" title="单元格样式" name="table-cell">
                <div class="style-section">
                  <div class="style-row">
                    <span>字体颜色</span>
                    <el-color-picker v-model="chartStyleConfig.tableCellColor" size="small" @change="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>字号</span>
                    <el-input-number v-model="chartStyleConfig.tableCellFontSize" :min="12" :max="24" size="small" :controls="false" class="style-num" @change="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>斑马纹</span>
                    <el-switch v-model="chartStyleConfig.tableStripe" size="small" @change="emitChartStyle" />
                  </div>
                </div>
              </el-collapse-item>

              <el-collapse-item v-if="styleProps.includes('table-total')" title="汇总行" name="table-total">
                <div class="style-section">
                  <div class="style-row">
                    <span>显示合计行</span>
                    <el-switch v-model="chartStyleConfig.showTableTotal" size="small" @change="emitChartStyle" />
                  </div>
                </div>
              </el-collapse-item>

              <!-- Indicator-specific style sections -->
              <el-collapse-item v-if="styleProps.includes('indicator-value')" title="指标值样式" name="indicator-value">
                <div class="style-section">
                  <div class="style-row">
                    <span>字号</span>
                    <el-input-number v-model="chartStyleConfig.indicatorValueSize" :min="16" :max="120" size="small" :controls="false" class="style-num" @change="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>颜色</span>
                    <el-color-picker v-model="chartStyleConfig.indicatorValueColor" size="small" @change="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>字重</span>
                    <el-select v-model="chartStyleConfig.indicatorValueWeight" size="small" class="style-select" @change="emitChartStyle">
                      <el-option label="正常" value="normal" />
                      <el-option label="粗体" value="bold" />
                      <el-option label="极粗" :value="800" />
                    </el-select>
                  </div>
                  <div class="style-row">
                    <span>千分位</span>
                    <el-switch v-model="chartStyleConfig.indicatorThousandSep" size="small" @change="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>前缀</span>
                    <el-input v-model="chartStyleConfig.indicatorPrefix" size="small" class="style-input" @input="emitChartStyle" />
                  </div>
                  <div class="style-row">
                    <span>后缀</span>
                    <el-input v-model="chartStyleConfig.indicatorSuffix" size="small" class="style-input" @input="emitChartStyle" />
                  </div>
                </div>
              </el-collapse-item>

              <el-collapse-item v-if="styleProps.includes('indicator-name')" title="指标名称样式" name="indicator-name">
                <div class="style-section">
                  <div class="style-row">
                    <span>显示名称</span>
                    <el-switch v-model="chartStyleConfig.showIndicatorName" size="small" @change="emitChartStyle" />
                  </div>
                  <div v-if="chartStyleConfig.showIndicatorName" class="style-row">
                    <span>字号</span>
                    <el-input-number v-model="chartStyleConfig.indicatorNameSize" :min="10" :max="36" size="small" :controls="false" class="style-num" @change="emitChartStyle" />
                  </div>
                  <div v-if="chartStyleConfig.showIndicatorName" class="style-row">
                    <span>颜色</span>
                    <el-color-picker v-model="chartStyleConfig.indicatorNameColor" size="small" @change="emitChartStyle" />
                  </div>
                </div>
              </el-collapse-item>

              <el-collapse-item title="背景" name="background">
                <div class="style-section">
                  <div class="style-row">
                    <span>背景色</span>
                    <el-color-picker v-model="local.styleConfig.bgColor" show-alpha size="small" @change="emitUpdate" />
                  </div>
                  <div class="style-row">
                    <span>背景图</span>
                  </div>
                  <el-input v-model="local.styleConfig.bgImage" size="small" placeholder="背景图URL" @input="emitUpdate" class="mt-2px" />
                </div>
              </el-collapse-item>

              <el-collapse-item title="边框" name="border">
                <div class="style-section">
                  <div class="style-row">
                    <span>边框样式</span>
                    <el-select v-model="local.styleConfig.borderStyle" size="small" class="style-select" @change="emitUpdate">
                      <el-option label="无" value="none" />
                      <el-option label="实线" value="solid" />
                      <el-option label="虚线" value="dashed" />
                      <el-option label="点线" value="dotted" />
                    </el-select>
                  </div>
                  <template v-if="local.styleConfig.borderStyle && local.styleConfig.borderStyle !== 'none'">
                    <div class="style-row">
                      <span>边框颜色</span>
                      <el-color-picker v-model="local.styleConfig.borderColor" show-alpha size="small" @change="emitUpdate" />
                    </div>
                    <div class="style-row">
                      <span>边框宽度</span>
                      <el-input-number v-model="local.styleConfig.borderWidth" :min="1" :max="10" size="small" :controls="false" class="style-num" @change="emitUpdate" />
                    </div>
                  </template>
                  <div class="style-row">
                    <span>圆角</span>
                    <el-input-number v-model="local.styleConfig.borderRadius" :min="0" :max="50" size="small" :controls="false" class="style-num" @change="emitUpdate" />
                  </div>
                  <div class="style-row">
                    <span>阴影</span>
                    <el-switch v-model="local.styleConfig.shadow" size="small" @change="emitUpdate" />
                  </div>
                </div>
              </el-collapse-item>

              <el-collapse-item title="外观" name="appearance">
                <div class="style-section">
                  <div class="style-row">
                    <span>透明度</span>
                    <el-slider v-model="local.styleConfig.opacity" :min="10" :max="100" size="small" class="style-slider" @change="emitUpdate" />
                  </div>
                  <div class="style-row">
                    <span>内边距</span>
                    <el-input-number v-model="local.styleConfig.padding" :min="0" :max="40" size="small" :controls="false" class="style-num" @change="emitUpdate" />
                  </div>
                </div>
              </el-collapse-item>
            </el-collapse>
          </template>

          <!-- Non-chart widget styles -->
          <template v-else>
            <el-collapse v-model="nonChartStyleSections" class="style-collapse">
              <el-collapse-item title="背景" name="background">
                <div class="style-section">
                  <div class="style-row">
                    <span>背景色</span>
                    <el-color-picker v-model="local.styleConfig.bgColor" show-alpha size="small" @change="emitUpdate" />
                  </div>
                  <div class="style-row">
                    <span>背景图</span>
                  </div>
                  <el-input v-model="local.styleConfig.bgImage" size="small" placeholder="背景图URL" @input="emitUpdate" class="mt-2px" />
                </div>
              </el-collapse-item>
              <el-collapse-item title="边框" name="border">
                <div class="style-section">
                  <div class="style-row">
                    <span>边框样式</span>
                    <el-select v-model="local.styleConfig.borderStyle" size="small" class="style-select" @change="emitUpdate">
                      <el-option label="无" value="none" />
                      <el-option label="实线" value="solid" />
                      <el-option label="虚线" value="dashed" />
                      <el-option label="点线" value="dotted" />
                    </el-select>
                  </div>
                  <template v-if="local.styleConfig.borderStyle && local.styleConfig.borderStyle !== 'none'">
                    <div class="style-row">
                      <span>边框颜色</span>
                      <el-color-picker v-model="local.styleConfig.borderColor" show-alpha size="small" @change="emitUpdate" />
                    </div>
                    <div class="style-row">
                      <span>边框宽度</span>
                      <el-input-number v-model="local.styleConfig.borderWidth" :min="1" :max="10" size="small" :controls="false" class="style-num" @change="emitUpdate" />
                    </div>
                  </template>
                  <div class="style-row">
                    <span>圆角</span>
                    <el-input-number v-model="local.styleConfig.borderRadius" :min="0" :max="50" size="small" :controls="false" class="style-num" @change="emitUpdate" />
                  </div>
                </div>
              </el-collapse-item>
              <el-collapse-item title="外观" name="appearance">
                <div class="style-section">
                  <div class="style-row">
                    <span>透明度</span>
                    <el-slider v-model="local.styleConfig.opacity" :min="0" :max="100" size="small" class="style-slider" @change="emitUpdate" />
                  </div>
                  <div class="style-row">
                    <span>内边距</span>
                    <el-input-number v-model="local.styleConfig.padding" :min="0" :max="40" size="small" :controls="false" class="style-num" @change="emitUpdate" />
                  </div>
                  <div class="style-row">
                    <span>阴影</span>
                    <el-switch v-model="local.styleConfig.shadow" size="small" @change="emitUpdate" />
                  </div>
                </div>
              </el-collapse-item>
            </el-collapse>
          </template>
        </el-scrollbar>
      </el-tab-pane>

      <!-- 高级配置 (chart only) -->
      <el-tab-pane v-if="isChart" label="高级" name="advanced">
        <el-scrollbar class="tab-scroll">
          <el-collapse v-model="advancedExpandedSections" class="style-collapse">
            <el-collapse-item v-if="advancedProps.includes('function-cfg')" title="功能配置" name="function-cfg">
              <div class="style-section">
                <div class="style-row">
                  <span>启用缩略轴</span>
                  <el-switch v-model="chartStyleConfig.enableDataZoom" size="small" @change="emitChartStyle" />
                </div>
                <div class="style-row">
                  <span>空值处理</span>
                  <el-select v-model="chartStyleConfig.nullHandling" size="small" class="style-select" @change="emitChartStyle">
                    <el-option label="跳过" value="skip" />
                    <el-option label="补零" value="zero" />
                    <el-option label="连接" value="connect" />
                    <el-option label="虚线" value="dash" />
                  </el-select>
                </div>
                <div class="style-row">
                  <span>独立刷新(秒)</span>
                  <el-input-number v-model="chartStyleConfig.refreshInterval" :min="0" :max="3600" :step="10" size="small" :controls="false" class="style-num" @change="emitChartStyle" />
                </div>
              </div>
            </el-collapse-item>

            <el-collapse-item v-if="advancedProps.includes('assist-line')" title="参考线" name="assist-line">
              <div class="style-section">
                <div v-for="(line, idx) in (chartStyleConfig.referenceLines || [])" :key="idx" class="ref-line-row">
                  <el-input v-model="line.label" size="small" placeholder="名称" class="ref-line-name" @input="emitChartStyle" />
                  <el-input-number v-model="line.value" size="small" :controls="false" placeholder="值" class="ref-line-val" @change="emitChartStyle" />
                  <el-color-picker v-model="line.color" size="small" @change="emitChartStyle" />
                  <el-button text type="danger" size="small" @click="removeReferenceLine(idx)">
                    <Icon icon="ep:close" :size="12" />
                  </el-button>
                </div>
                <el-button size="small" text type="primary" @click="addReferenceLine">
                  <Icon icon="ep:plus" class="mr-4px" />添加参考线
                </el-button>
              </div>
            </el-collapse-item>

            <el-collapse-item v-if="advancedProps.includes('threshold')" title="条件样式" name="threshold">
              <div class="style-section">
                <div v-for="(rule, idx) in (chartStyleConfig.conditionalStyles || [])" :key="idx" class="cond-row">
                  <el-select v-model="rule.operator" size="small" class="cond-op" @change="emitChartStyle">
                    <el-option label=">" value="gt" />
                    <el-option label=">=" value="gte" />
                    <el-option label="<" value="lt" />
                    <el-option label="<=" value="lte" />
                    <el-option label="=" value="eq" />
                  </el-select>
                  <el-input-number v-model="rule.threshold" size="small" :controls="false" class="cond-val" @change="emitChartStyle" />
                  <el-color-picker v-model="rule.bgColor" size="small" @change="emitChartStyle" />
                  <el-button text type="danger" size="small" @click="removeConditionalStyle(idx)">
                    <Icon icon="ep:close" :size="12" />
                  </el-button>
                </div>
                <el-button size="small" text type="primary" @click="addConditionalStyle">
                  <Icon icon="ep:plus" class="mr-4px" />添加条件
                </el-button>
              </div>
            </el-collapse-item>

            <el-collapse-item v-if="advancedProps.includes('scroll-cfg')" title="滚动配置" name="scroll-cfg">
              <div class="style-section">
                <div class="style-row">
                  <span>自动滚动</span>
                  <el-switch v-model="chartStyleConfig.tableAutoScroll" size="small" @change="emitChartStyle" />
                </div>
                <div v-if="chartStyleConfig.tableAutoScroll" class="style-row">
                  <span>滚动间隔(秒)</span>
                  <el-input-number v-model="chartStyleConfig.tableScrollInterval" :min="1" :max="30" size="small" :controls="false" class="style-num" @change="emitChartStyle" />
                </div>
                <div class="style-row">
                  <span>每页行数</span>
                  <el-input-number v-model="chartStyleConfig.tablePageSize" :min="5" :max="100" size="small" :controls="false" class="style-num" @change="emitChartStyle" />
                </div>
              </div>
            </el-collapse-item>

            <el-collapse-item v-if="advancedProps.includes('linkage')" title="联动" name="linkage">
              <div class="style-section">
                <div class="style-row">
                  <span>启用联动</span>
                  <el-switch v-model="chartStyleConfig.enableLinkage" size="small" @change="emitChartStyle" />
                </div>
                <div class="tip-text">开启后，点击图表数据可联动筛选其他图表</div>
              </div>
            </el-collapse-item>

            <el-collapse-item v-if="advancedProps.includes('linkage')" title="下钻" name="drill-down">
              <div class="style-section">
                <div class="tip-text mb-8px">配置下钻字段路径，点击图表数据可逐级深入</div>
                <div v-for="(field, idx) in (chartConfig.drillFields || [])" :key="idx" class="drill-field-row">
                  <span class="drill-field-level">{{ idx + 1 }}</span>
                  <el-input v-model="field.fieldId" size="small" placeholder="字段ID" class="drill-field-input" @input="handleChartConfigChange" />
                  <el-input v-model="field.label" size="small" placeholder="显示名" class="drill-field-input" @input="handleChartConfigChange" />
                  <el-button text type="danger" size="small" @click="removeDrillField(idx)">
                    <Icon icon="ep:close" :size="12" />
                  </el-button>
                </div>
                <el-button size="small" text type="primary" @click="addDrillField">
                  <Icon icon="ep:plus" class="mr-4px" />添加下钻层级
                </el-button>
              </div>
            </el-collapse-item>

            <el-collapse-item v-if="advancedProps.includes('jump-set')" title="跳转设置" name="jump-set">
              <div class="style-section">
                <div class="style-row">
                  <span>启用跳转</span>
                  <el-switch v-model="chartStyleConfig.enableJump" size="small" @change="emitChartStyle" />
                </div>
                <el-input v-if="chartStyleConfig.enableJump" v-model="chartStyleConfig.jumpUrl" size="small" placeholder="跳转URL（支持参数占位符）" @input="emitChartStyle" class="mt-4px" />
              </div>
            </el-collapse-item>
          </el-collapse>
        </el-scrollbar>
      </el-tab-pane>

      <!-- 动画 -->
      <el-tab-pane label="动画" name="animation">
        <el-scrollbar class="tab-scroll">
          <el-form label-position="top" size="small" class="prop-form">
            <el-form-item label="入场动画">
              <el-select v-model="local.animationConfig.enterType" clearable @change="emitUpdate">
                <el-option label="无" value="" />
                <el-option label="淡入" value="fadeIn" />
                <el-option label="从左滑入" value="slideInLeft" />
                <el-option label="从右滑入" value="slideInRight" />
                <el-option label="从上滑入" value="slideInDown" />
                <el-option label="从下滑入" value="slideInUp" />
                <el-option label="弹入" value="bounceIn" />
                <el-option label="缩放" value="zoomIn" />
              </el-select>
            </el-form-item>
            <el-form-item v-if="local.animationConfig.enterType" label="入场时长(ms)">
              <el-input-number v-model="local.animationConfig.enterDuration" :min="100" :max="3000" :step="100" @change="emitUpdate" />
            </el-form-item>
            <el-form-item v-if="local.animationConfig.enterType" label="延迟(ms)">
              <el-input-number v-model="local.animationConfig.enterDelay" :min="0" :max="5000" :step="100" @change="emitUpdate" />
            </el-form-item>
            <el-form-item label="循环动画">
              <el-select v-model="local.animationConfig.loopType" clearable @change="emitUpdate">
                <el-option label="无" value="" />
                <el-option label="脉冲" value="pulse" />
                <el-option label="旋转" value="rotate" />
                <el-option label="闪烁" value="blink" />
                <el-option label="弹跳" value="bounce" />
                <el-option label="浮动" value="float" />
              </el-select>
            </el-form-item>
          </el-form>
        </el-scrollbar>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import InlineChartEditor from '@/views/databi/components/InlineChartEditor.vue'
import {
  colorSchemes,
  getChartTypeClass,
  getStyleProperties,
  getAdvancedProperties
} from '@/views/databi/components/chartTypeData'

const props = defineProps<{ component: any }>()
const emit = defineEmits<{
  update: [component: any]
  delete: [id: number]
}>()

const activeTab = ref('props')
const local = ref<any>({ config: {}, styleConfig: {}, animationConfig: {} })
const styleExpandedSections = ref<string[]>(['basic-style', 'title', 'legend', 'color-scheme', 'background'])
const advancedExpandedSections = ref<string[]>(['function-cfg'])
const nonChartStyleSections = ref<string[]>(['background', 'border', 'appearance'])

const isChart = computed(() => component.value?.componentType === 'chart')
const component = computed(() => props.component)

// Chart type class determines which style/advanced sections to show
const chartType = computed(() => local.value.config?.chartConfig?.chartType || 'column')
const typeClass = computed(() => getChartTypeClass(chartType.value))
const styleProps = computed(() => getStyleProperties(typeClass.value))
const advancedProps = computed(() => getAdvancedProperties(typeClass.value))

// Chart config for InlineChartEditor
const chartConfig = ref<any>({})

// Chart-specific style config
const chartStyleConfig = ref<any>({
  showLegend: true,
  legendPosition: 'top',
  legendFontSize: 12,
  legendColor: '#e0e0e0',
  showTitle: false,
  titleText: '',
  titleFontSize: 16,
  titleColor: '#e0e0e0',
  titleAlign: 'center',
  titleBold: false,
  titleItalic: false,
  showTooltip: true,
  tooltipBgColor: 'rgba(0,0,0,0.7)',
  tooltipFontColor: '#fff',
  showLabel: false,
  labelPosition: 'top',
  labelContent: 'value',
  labelFontSize: 12,
  labelColor: '#e0e0e0',
  smooth: false,
  showArea: false,
  barWidth: 50,
  enableDataZoom: false,
  nullHandling: 'skip',
  refreshInterval: 0,
  showXLabel: true,
  xLabelRotate: 0,
  xAxisName: '',
  xLabelColor: '#aaa',
  xAxisLineColor: '#555',
  showYLabel: true,
  yAxisName: '',
  yMin: '',
  yMax: '',
  yLabelColor: '#aaa',
  colorScheme: null,
  referenceLines: [],
  conditionalStyles: [],
  // Table
  tableHeaderBg: '#1a2a3a',
  tableHeaderColor: '#e0e0e0',
  tableHeaderFontSize: 14,
  tableCellColor: '#ccc',
  tableCellFontSize: 13,
  tableStripe: true,
  showTableTotal: false,
  tableAutoScroll: false,
  tableScrollInterval: 5,
  tablePageSize: 20,
  // Indicator
  indicatorValueSize: 36,
  indicatorValueColor: '#00d2ff',
  indicatorValueWeight: 'bold',
  indicatorThousandSep: true,
  indicatorPrefix: '',
  indicatorSuffix: '',
  showIndicatorName: true,
  indicatorNameSize: 14,
  indicatorNameColor: '#aaa',
  // Linkage/jump
  enableLinkage: false,
  enableJump: false,
  jumpUrl: ''
})

watch(
  () => props.component,
  (c) => {
    local.value = JSON.parse(JSON.stringify(c || { config: {}, styleConfig: {}, animationConfig: {} }))
    if (!local.value.config) local.value.config = {}
    if (!local.value.styleConfig) local.value.styleConfig = {}
    if (!local.value.animationConfig) local.value.animationConfig = {}
    chartConfig.value = local.value.config?.chartConfig || {}
    // Initialize chart style config
    const sc = chartConfig.value.styleConfig || {}
    chartStyleConfig.value = { ...chartStyleConfig.value, ...sc }
  },
  { immediate: true, deep: true }
)

const emitUpdate = () => emit('update', { ...local.value })

const handleChartConfigChange = () => {
  if (!local.value.config) local.value.config = {}
  local.value.config.chartConfig = { ...chartConfig.value }
  emitUpdate()
}

const emitChartStyle = () => {
  chartConfig.value.styleConfig = { ...chartStyleConfig.value }
  handleChartConfigChange()
}

// Color scheme
const isActiveScheme = (scheme: string[]) => {
  const current = chartStyleConfig.value.colorScheme
  if (!current) return false
  return JSON.stringify(current) === JSON.stringify(scheme)
}

const selectColorScheme = (scheme: string[]) => {
  chartStyleConfig.value.colorScheme = [...scheme]
  emitChartStyle()
}

// Reference lines
const addReferenceLine = () => {
  if (!chartStyleConfig.value.referenceLines) chartStyleConfig.value.referenceLines = []
  chartStyleConfig.value.referenceLines.push({ label: '', value: 0, color: '#ee6666' })
  emitChartStyle()
}
const removeReferenceLine = (idx: number) => {
  chartStyleConfig.value.referenceLines.splice(idx, 1)
  emitChartStyle()
}

// Conditional styles
const addConditionalStyle = () => {
  if (!chartStyleConfig.value.conditionalStyles) chartStyleConfig.value.conditionalStyles = []
  chartStyleConfig.value.conditionalStyles.push({ operator: 'gt', threshold: 0, bgColor: '#ee6666' })
  emitChartStyle()
}
const removeConditionalStyle = (idx: number) => {
  chartStyleConfig.value.conditionalStyles.splice(idx, 1)
  emitChartStyle()
}

// Filter options
const addFilterOption = () => {
  if (!local.value.config.options) local.value.config.options = []
  local.value.config.options.push({ label: '', value: '' })
  emitUpdate()
}
const removeFilterOption = (idx: number) => {
  local.value.config.options.splice(idx, 1)
  emitUpdate()
}

// Tab items
const addTab = () => {
  if (!local.value.config.tabs) local.value.config.tabs = []
  local.value.config.tabs.push({ label: '标签', chartId: null })
  emitUpdate()
}
const removeTab = (idx: number) => {
  local.value.config.tabs.splice(idx, 1)
  emitUpdate()
}

// Drill-down fields
const addDrillField = () => {
  if (!chartConfig.value.drillFields) chartConfig.value.drillFields = []
  chartConfig.value.drillFields.push({ fieldId: '', label: '' })
  handleChartConfigChange()
}
const removeDrillField = (idx: number) => {
  chartConfig.value.drillFields.splice(idx, 1)
  handleChartConfigChange()
}
</script>

<style scoped lang="scss">
.property-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  color: #e0e0e0;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  border-bottom: 1px solid #333;
  flex-shrink: 0;
}

.panel-title {
  font-weight: 600;
  font-size: 14px;
}

.property-tabs {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  :deep(.el-tabs__header) {
    padding: 0 12px;
    margin: 0;
    flex-shrink: 0;
  }
  :deep(.el-tabs__content) {
    flex: 1;
    overflow: hidden;
  }
  :deep(.el-tab-pane) {
    height: 100%;
  }
}

.tab-scroll {
  height: 100%;
}

.prop-form {
  padding: 8px 16px;
}

.section-title {
  font-size: 12px;
  font-weight: 600;
  color: #aaa;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin: 12px 0 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid #333;
}

.option-row {
  display: flex;
  gap: 4px;
  margin-bottom: 4px;
  align-items: center;
  .el-input {
    flex: 1;
  }
}

// ─── Style collapse ──────────────────────────────────────────────────────────
.style-collapse {
  border: none;

  :deep(.el-collapse-item__header) {
    height: 36px;
    line-height: 36px;
    font-size: 12px;
    font-weight: 600;
    background: transparent;
    border-bottom: 1px solid #333;
    padding: 0 12px;
    color: #ccc;
  }

  :deep(.el-collapse-item__wrap) {
    border: none;
    background: transparent;
  }

  :deep(.el-collapse-item__content) {
    padding: 0;
    color: #bbb;
  }
}

.style-section {
  padding: 8px 12px 12px;
}

.style-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #bbb;
  min-height: 32px;
}

.style-select {
  width: 100px;
}

.style-input {
  width: 100px;
}

.style-num {
  width: 80px;
}

.style-slider {
  width: 120px;
}

.tip-text {
  font-size: 11px;
  color: #777;
  margin-top: 4px;
}

// ─── Color schemes ──────────────────────────────────────────────────────────
.color-schemes {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.color-scheme {
  display: flex;
  gap: 4px;
  padding: 5px 8px;
  border-radius: 4px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s;

  &:hover {
    border-color: #555;
  }
  &.active {
    border-color: var(--el-color-primary);
    background: rgba(64, 158, 255, 0.1);
  }
}

.color-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
}

// ─── Reference lines ────────────────────────────────────────────────────────
.ref-line-row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 6px;
}

.ref-line-name {
  width: 80px;
  flex-shrink: 0;
}

.ref-line-val {
  width: 70px;
  flex-shrink: 0;
}

// ─── Conditional styles ─────────────────────────────────────────────────────
.cond-row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 6px;
}

.cond-op {
  width: 60px;
  flex-shrink: 0;
}

.cond-val {
  width: 80px;
  flex-shrink: 0;
}

// ─── Drill-down fields ──────────────────────────────────────────────────────
.drill-field-row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 6px;
}

.drill-field-level {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(64, 158, 255, 0.2);
  color: var(--el-color-primary);
  font-size: 11px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.drill-field-input {
  flex: 1;
  min-width: 0;
}
</style>
