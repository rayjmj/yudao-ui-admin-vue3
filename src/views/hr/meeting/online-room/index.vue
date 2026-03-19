<template>
  <div class="meeting-room-page">
    <!-- Connecting overlay -->
    <div v-if="state === 'connecting'" class="connecting-overlay">
      <div class="connecting-content">
        <div class="pulse-rings"></div>
        <p class="status-text">{{ t('hr.meeting.connecting') }}</p>
        <p class="status-hint">{{ t('hr.meeting.connectingHint') }}</p>
      </div>
    </div>

    <!-- Unlock audio overlay (browser autoplay policy) -->
    <div v-if="state === 'connected' && !canPlaybackAudio" class="audio-overlay">
      <p class="text">{{ t('hr.meeting.clickToEnableAudio') }}</p>
      <div class="audio-overlay-actions">
        <el-button type="primary" @click="handleStartAudio">
          {{ t('hr.meeting.enableAudio') }}
        </el-button>
        <el-button @click="handleSkipAudio">{{ t('hr.meeting.skipAudio') }}</el-button>
      </div>
    </div>

    <!-- Reconnecting overlay -->
    <div v-if="state === 'connected' && reconnecting" class="reconnecting-overlay">
      <p class="text">{{ t('hr.meeting.reconnecting') }}</p>
    </div>

    <!-- Main room UI -->
    <div v-if="state === 'connected'" class="room-content">
      <!-- Top bar -->
      <div class="top-bar">
        <span class="title">{{ title }}</span>
        <div class="top-right">
          <span v-if="connectionQuality >= 0" class="quality-dot" :class="qualityClass"></span>
          <span class="duration">{{ formatDuration(elapsedSeconds) }}</span>
          <span class="participant-count clickable" @click="participantsDrawer = true" :title="t('hr.meeting.participantsDesc')">
            <Icon icon="ep:user" class="participant-icon" />
            {{ participantsCount }} {{ t('hr.meeting.participants') }}
          </span>
        </div>
      </div>

      <!-- 举手悬浮提示 — 浮在页面上方，不挤压视频 -->
      <Transition name="el-fade-in">
        <div v-if="raisedHandNames.length > 0" class="raised-hand-float">
          <span class="raised-hand-float-icon">🙌</span>
          <span class="raised-hand-float-text">{{ raisedHandNames.join('、') }}</span>
        </div>
      </Transition>

      <!-- Video layout: Speaker view (main + thumbnails) or Gallery view (equal grid) -->
      <div class="video-area" :class="[layoutMode, { 'is-single-speaker': layoutMode === 'speaker' && !thumbnailItems.length }]">
        <!-- Speaker view: main + thumbnail strip -->
        <template v-if="layoutMode === 'speaker'">
          <div class="speaker-main-wrap" :class="{ 'is-single': !thumbnailItems.length }">
            <div ref="mainVideoRef" class="speaker-main"></div>
            <div v-if="!mainViewItem" class="video-empty-hint">
              {{ t('hr.meeting.videoEmptyHint') }}
            </div>
            <div v-else class="main-video-label">
              {{ mainViewItem.label }}
              <span v-if="isParticipantRaisedHand(mainViewItem)" class="raise-hand-badge" :title="t('hr.meeting.raiseHand')">🙌</span>
            </div>
          </div>
          <div class="thumbnail-strip" v-if="thumbnailItems.length">
            <el-tooltip
              v-for="item in thumbnailItems"
              :key="item.key"
              :content="pinnedIdentity === item.participantIdentity ? t('hr.meeting.unpinParticipant') : t('hr.meeting.pinParticipant')"
              placement="top"
            >
              <div
                :ref="(el) => setThumbRef(item.key, el)"
                class="thumbnail-tile"
                :class="{ 'is-pinned': pinnedIdentity === item.participantIdentity }"
                @click="handleTileClick(item)"
              >
              <div class="thumbnail-inner"></div>
              <div class="thumbnail-label">
                {{ item.isLocal ? t('hr.meeting.you') : item.label }}
                <Icon v-if="pinnedIdentity === item.participantIdentity" icon="ep:aim" class="pin-icon" />
                <span v-if="isParticipantRaisedHand(item)" class="raise-hand-badge">🙌</span>
              </div>
              </div>
            </el-tooltip>
          </div>
        </template>
        <!-- Gallery view: equal grid -->
        <template v-else>
          <div ref="galleryGridRef" class="gallery-grid"></div>
          <div v-if="state === 'connected' && !videoItems.length" class="video-empty-hint">
            {{ t('hr.meeting.videoEmptyHint') }}
          </div>
        </template>
      </div>

      <!-- Subtitle bar -->
      <div v-if="showSubtitles && subtitleText" class="subtitle-bar">
        {{ subtitleText }}
      </div>

      <!-- Danmaku (latest chat 5s) -->
      <Transition name="danmaku">
        <div v-if="danmakuText" class="danmaku-bar">
          {{ danmakuText }}
        </div>
      </Transition>

      <!-- Control bar -->
      <div class="control-bar">
        <el-tooltip :content="micEnabled ? t('hr.meeting.mute') : t('hr.meeting.unmute')">
          <el-button
            :type="micEnabled ? 'primary' : 'default'"
            circle
            class="control-btn"
            @click="toggleMic"
          >
            <span class="icon-with-slash-wrap">
              <Icon icon="ep:microphone" />
              <span v-if="!micEnabled" class="icon-slash"></span>
            </span>
          </el-button>
        </el-tooltip>
        <el-tooltip :content="cameraEnabled ? t('hr.meeting.turnOffCamera') : t('hr.meeting.turnOnCamera')">
          <el-button
            :type="cameraEnabled ? 'primary' : 'default'"
            circle
            class="control-btn"
            @click="toggleCamera"
          >
            <span class="icon-with-slash-wrap">
              <Icon icon="ep:video-camera" />
              <span v-if="!cameraEnabled" class="icon-slash"></span>
            </span>
          </el-button>
        </el-tooltip>
        <el-tooltip :content="screenShareEnabled ? t('hr.meeting.stopShare') : t('hr.meeting.screenShare')">
          <el-button
            :type="screenShareEnabled ? 'primary' : 'default'"
            circle
            class="control-btn"
            @click="toggleScreenShare"
          >
            <span class="icon-with-slash-wrap">
              <Icon icon="ep:monitor" />
              <span v-if="!screenShareEnabled" class="icon-slash"></span>
            </span>
          </el-button>
        </el-tooltip>
        <el-tooltip :content="t('hr.meeting.participants') + ' - ' + t('hr.meeting.participantsDesc')">
          <el-button type="default" circle class="control-btn" @click="participantsDrawer = true">
            <Icon icon="ep:user" />
          </el-button>
        </el-tooltip>
        <el-tooltip :content="t('hr.meeting.chat') + ' - ' + t('hr.meeting.chatDesc')">
          <el-button type="default" circle class="control-btn" @click="chatDrawer = true">
            <Icon icon="ep:chat-dot-round" />
            <span v-if="unreadChatCount > 0" class="control-badge">{{ unreadChatCount }}</span>
          </el-button>
        </el-tooltip>
        <el-tooltip v-if="cameraItems.length >= 2" :content="t('hr.meeting.layoutToggleTip')">
          <el-button
            :type="layoutMode === 'gallery' ? 'primary' : 'default'"
            circle
            class="control-btn"
            @click="toggleLayoutMode"
          >
            <Icon :icon="layoutMode === 'speaker' ? 'ep:grid' : 'ep:video-play'" />
          </el-button>
        </el-tooltip>
        <div ref="moreMenuWrapRef" class="meeting-more-wrap">
          <el-tooltip :content="t('hr.meeting.moreOptions')">
            <el-button
              type="default"
              circle
              class="control-btn"
              :class="{ 'is-active': moreMenuOpen }"
              @click="moreMenuOpen = !moreMenuOpen"
            >
              <Icon icon="ep:more-filled" />
            </el-button>
          </el-tooltip>
          <Transition name="el-zoom-in-top">
            <div
              v-show="moreMenuOpen"
              class="meeting-more-menu"
              role="menu"
              @click.stop
            >
              <div
                class="meeting-more-item"
                role="menuitem"
                @click.stop="handleMoreOption('subtitles')"
              >
                <Icon icon="ep:document" class="mr-6px" />
                {{ showSubtitles ? t('hr.meeting.hideSubtitles') : t('hr.meeting.showSubtitles') }}
              </div>
              <div
                class="meeting-more-item"
                role="menuitem"
                @click.stop="handleMoreOption('raiseHand')"
              >
                <span class="mr-6px">🙌</span>
                {{ raiseHand ? t('hr.meeting.lowerHand') : t('hr.meeting.raiseHand') }}
              </div>
              <div
                v-if="isHost"
                class="meeting-more-item"
                role="menuitem"
                @click.stop="handleMoreOption('recording')"
              >
                <Icon icon="ep:video-recording" class="mr-6px" />
                {{ recordingActive ? t('hr.meeting.stopRecording') : t('hr.meeting.startRecording') }}
              </div>
              <div
                class="meeting-more-item"
                role="menuitem"
                @click.stop="handleMoreOption('invite')"
              >
                <Icon icon="ep:user-filled" class="mr-6px" />
                {{ t('hr.meeting.invite') }}
              </div>
            </div>
          </Transition>
        </div>
        <el-tooltip :content="t('hr.meeting.hangUp')">
          <el-button type="danger" circle class="control-btn" @click="handleHangUp">
            <Icon icon="ep:phone" style="transform: rotate(135deg)" />
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- Participants drawer -->
    <el-drawer
      v-model="participantsDrawer"
      :title="t('hr.meeting.participants')"
      direction="rtl"
      size="320px"
      :modal="false"
      class="meeting-drawer-dark"
      header-class="meeting-drawer-dark-header"
      body-class="meeting-drawer-dark-body"
    >
      <div class="participants-list">
        <div v-if="room?.localParticipant" class="participant-item">
          <span class="name">{{ room.localParticipant.name || room.localParticipant.identity }} ({{ t('hr.meeting.you') }})</span>
          <el-tag v-if="isHost" size="small">{{ t('hr.meeting.host') }}</el-tag>
        </div>
        <div
          v-for="item in remoteParticipantsList"
          :key="item.identity"
          class="participant-item"
        >
          <span class="name">{{ item.name || item.identity }}</span>
          <div class="participant-actions">
            <el-tooltip v-if="isHost" :content="t('hr.meeting.mute')">
              <el-button link size="small" @click="muteParticipant(item.identity)">
                <Icon icon="ep:turn-off-microphone" />
              </el-button>
            </el-tooltip>
            <el-tooltip v-if="isHost" :content="t('hr.meeting.remove')">
              <el-button link size="small" type="danger" @click="removeParticipant(item.identity)">
                <Icon icon="ep:delete" />
              </el-button>
            </el-tooltip>
          </div>
        </div>
        <p v-if="room && remoteParticipantsList.length === 0" class="participants-empty">
          {{ t('hr.meeting.onlyYou') }}
        </p>
      </div>
    </el-drawer>

    <!-- Chat drawer -->
    <el-drawer
      v-model="chatDrawer"
      :title="t('hr.meeting.chat')"
      direction="rtl"
      size="360px"
      :modal="false"
      class="meeting-drawer-dark"
      header-class="meeting-drawer-dark-header"
      body-class="meeting-drawer-dark-body"
      @opened="onChatOpened"
    >
      <div class="chat-panel">
        <div ref="chatListRef" class="chat-messages">
          <div
            v-for="msg in chatMessages"
            :key="msg.id"
            class="chat-message"
          >
            <span class="sender">{{ msg.senderName || 'User' }}:</span>
            <template v-if="msg.msgType === 'IMAGE' && msg.attachmentUrl">
              <img
                :src="getAttachmentUrl(msg.attachmentUrl)"
                class="chat-msg-image"
                alt=""
              />
              <span v-if="msg.content" class="content">{{ msg.content }}</span>
              <el-link
                type="primary"
                :href="getAttachmentUrl(msg.attachmentUrl)"
                :download="msg.attachmentName || 'image.jpg'"
                class="chat-download-link"
              >
                {{ t('hr.meeting.chatDownload') }}
              </el-link>
            </template>
            <template v-else-if="msg.msgType === 'FILE' && msg.attachmentUrl">
              <div class="chat-file-row">
                <Icon icon="ep:document" class="chat-file-icon" />
                <span class="chat-file-name">{{ msg.attachmentName || msg.content || t('hr.meeting.chatFile') }}</span>
                <el-link
                  type="primary"
                  :href="getAttachmentUrl(msg.attachmentUrl)"
                  :download="msg.attachmentName || 'file'"
                  class="chat-download-link"
                >
                  {{ t('hr.meeting.chatDownload') }}
                </el-link>
              </div>
            </template>
            <template v-else>
              <span class="content">{{ msg.content }}</span>
            </template>
          </div>
        </div>
        <div class="chat-input-row">
          <input
            ref="fileInputRef"
            type="file"
            style="display: none"
            @change="handleFileChange"
          />
          <div ref="chatEmojiWrapRef" class="chat-emoji-wrap">
            <el-button
              circle
              :disabled="chatSending"
              :type="showEmojiPanel ? 'primary' : undefined"
              @click="showEmojiPanel = !showEmojiPanel"
            >
              <Icon icon="fa:smile-o" />
            </el-button>
            <Transition name="el-zoom-in-top">
              <div
                v-show="showEmojiPanel"
                class="chat-emoji-menu"
                @click.stop
              >
                <div class="chat-emoji-panel">
                  <div
                    v-for="(emoji, idx) in EMOJI_LIST"
                    :key="idx"
                    class="chat-emoji-item"
                    @click.stop="onEmojiPress(emoji)"
                  >
                    {{ emoji }}
                  </div>
                </div>
              </div>
            </Transition>
          </div>
          <el-button circle :disabled="chatSending" @click="triggerFileInput">
            <Icon icon="ep:document" />
          </el-button>
          <el-input
            v-model="chatInput"
            :placeholder="t('hr.meeting.chatPlaceholder')"
            @keyup.enter="sendChat"
          />
          <el-button type="primary" :loading="chatSending" @click="sendChat">
            {{ t('hr.meeting.send') }}
          </el-button>
        </div>
      </div>
    </el-drawer>

    <!-- Invite dialog -->
    <UserSelectForm ref="inviteUserSelectRef" @confirm="handleInviteConfirm" />

    <!-- Error state -->
    <div v-if="state === 'error'" class="error-overlay">
      <div class="error-content">
        <p class="error-text">{{ errorMessage }}</p>
        <div class="error-actions">
          <el-button type="primary" @click="handleRetry">{{ t('common.retry') }}</el-button>
          <el-button @click="handleGoBack">{{ t('common.back') }}</el-button>
        </div>
      </div>
    </div>

    <!-- Unsupported browser -->
    <div v-if="state === 'unsupported'" class="error-overlay">
      <p class="error-text">{{ t('hr.meeting.browserNotSupported') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'OnlineMeetingRoom' })

import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from '@/hooks/web/useI18n'
import { onClickOutside } from '@vueuse/core'
import { useMessage } from '@/hooks/web/useMessage'
import { useUserStore } from '@/store/modules/user'
import { Room, RoomEvent, Track, VideoPresets, isBrowserSupported } from 'livekit-client'
import { OnlineMeetingApi } from '@/api/hr/onlineMeeting'
import UserSelectForm from '@/components/UserSelectForm/index.vue'

const { t } = useI18n()
const message = useMessage()
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

type RoomState = 'idle' | 'connecting' | 'connected' | 'error' | 'unsupported'

const state = ref<RoomState>('idle')
const room = ref<Room | null>(null)
const errorMessage = ref('')
const reconnecting = ref(false)
const canPlaybackAudio = ref(true)
const micEnabled = ref(true)
const cameraEnabled = ref(true)
const connectionQuality = ref(-1)
const elapsedSeconds = ref(0)
const subtitleText = ref('')
const videoRefs = ref<HTMLVideoElement[]>([])
const screenShareEnabled = ref(false)
const participantsDrawer = ref(false)
const chatDrawer = ref(false)
const chatMessages = ref<
  {
    id: number
    senderName?: string
    content: string
    msgType?: string
    attachmentUrl?: string
    attachmentName?: string
    attachmentSize?: number
    attachmentMime?: string
  }[]
>([])
const chatInput = ref('')
const chatListRef = ref<HTMLDivElement | null>(null)
const chatSending = ref(false)
const showEmojiPanel = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

/** 常用表情，点击插入到输入框 */
const EMOJI_LIST = [
  '😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😍', '🥰', '😘', '😗', '😋', '😛', '😜', '🤪', '😝',
  '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '🙄', '😏', '😣', '😥', '😮', '🤐', '😯', '😪', '😫', '😴',
  '👍', '👎', '👌', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '👇', '☝️', '🙌', '👏', '🙏', '💪', '❤️', '🧡', '💛',
  '💚', '💙', '💜', '🖤', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️',
  '🎉', '🎊', '🎈', '🎁', '🏆', '🥇', '🥈', '🥉', '⚽', '🏀', '🏈', '⚾', '🎾', '🎱', '🎳', '🎯', '🀄', '🎮', '👾', '🕹️',
  '📱', '📲', '💻', '⌨️', '🖥️', '🖨️', '🖱️', '💽', '💾', '💿', '📀', '🎵', '🎶', '🎼', '🎤', '🎧', '📻', '🎷', '🎸', '🎹',
]
const MAX_FILE_SIZE = 50 * 1024 * 1024
const MAX_IMAGE_SIZE = 10 * 1024 * 1024
const lastChatId = ref(0)
const unreadChatCount = ref(0)
const showSubtitles = ref(true)
const raiseHand = ref(false)
/** participant identity -> is raised hand (for remote participants, synced from attributes) */
const participantRaiseHandMap = ref<Record<string, boolean>>({})
const recordingActive = ref(false)
const recordingEgressId = ref('')
const danmakuText = ref('')
const danmakuTimer = ref<ReturnType<typeof setTimeout> | null>(null)
const isHost = ref(false)
/** 主持人 identity（admin:organizerId），用于选择性订阅 */
const hostIdentity = ref<string | null>(null)
const inviteUserSelectRef = ref<InstanceType<typeof UserSelectForm>>()

/** 商业级：最大订阅/渲染视频数，降低大会议带宽与 CPU */
const MAX_SUBSCRIBED_VIDEOS = 16
const MAX_RENDERED_VIDEOS = 16
const moreMenuWrapRef = ref<HTMLElement | null>(null)
const chatEmojiWrapRef = ref<HTMLElement | null>(null)

const roomName = computed(() => String(route.query.roomName || ''))
const token = computed(() => String(route.query.token || ''))
const serverUrl = computed(() => {
  let s = String(route.query.serverUrl || import.meta.env.VITE_LIVEKIT_WS_URL || '').trim()
  if (!s) return ''
  if (s.startsWith('wss://') || s.startsWith('ws://')) return s
  if (s.startsWith('https://')) return 'wss://' + s.slice(8)
  if (s.startsWith('http://')) return 'ws://' + s.slice(7)
  return s
})
const title = computed(() => decodeURIComponent(String(route.query.title || '') || t('hr.meeting.onlineRoom')))
const meetingId = computed(() => {
  const id = route.query.meetingId
  return id ? Number(id) : 0
})

const participantsCount = computed(() => {
  const r = room.value
  if (!r) return 0
  return r.remoteParticipants.size + 1
})

const remoteParticipantsList = computed(() => {
  const r = room.value
  if (!r) return []
  return Array.from(r.remoteParticipants.entries()).map(([identity, p]) => ({ identity, name: p.name || identity }))
})

const qualityClass = computed(() => {
  const q = connectionQuality.value
  if (q >= 4) return 'quality-excellent'
  if (q >= 3) return 'quality-good'
  if (q >= 2) return 'quality-fair'
  return 'quality-poor'
})

// Speaker view: main = pinned or screen share or dominant or first; thumbnails = rest
const screenShareItems = computed(() =>
  videoItems.value.filter((i) => i.isScreenShare)
)
const cameraItems = computed(() =>
  videoItems.value.filter((i) => !i.isScreenShare)
)

const mainViewItem = computed(() => {
  const items = videoItems.value
  if (!items.length) return null
  // 1. Screen share always takes main when present
  const screen = screenShareItems.value[0]
  if (screen) return screen
  // 2. Pinned participant
  if (pinnedIdentity.value) {
    const pinned = items.find((i) => i.participantIdentity === pinnedIdentity.value)
    if (pinned) return pinned
  }
  // 3. Dominant speaker (when 3+ participants)
  if (dominantSpeakerIdentity.value && cameraItems.value.length >= 2) {
    const dom = cameraItems.value.find((i) => i.participantIdentity === dominantSpeakerIdentity.value)
    if (dom) return dom
  }
  // 4. First remote with video, then local
  const remote = cameraItems.value.find((i) => !i.isLocal)
  if (remote) return remote
  return cameraItems.value[0] ?? null
})

const thumbnailItems = computed(() => {
  const main = mainViewItem.value
  if (!main) return []
  // All camera items except main; include self
  return cameraItems.value.filter((i) => i.key !== main.key)
})

/** 举手者显示名称列表（用于顶部横幅） */
const raisedHandNames = computed(() => {
  const r = room.value
  if (!r) return []
  const names: string[] = []
  if (raiseHand.value && r.localParticipant) {
    names.push(t('hr.meeting.you'))
  }
  for (const [identity, isRaised] of Object.entries(participantRaiseHandMap.value)) {
    if (!isRaised) continue
    if (identity === r.localParticipant?.identity) continue
    const p = r.getParticipantByIdentity(identity)
    names.push(p?.name || identity)
  }
  return names
})

interface VideoItem {
  key: string
  participantIdentity: string
  trackSid?: string
  isLocal: boolean
  isScreenShare: boolean
  label: string
}

const videoItems = ref<VideoItem[]>([])
const videoGridRef = ref<HTMLDivElement | null>(null)
const mainVideoRef = ref<HTMLDivElement | null>(null)
const galleryGridRef = ref<HTMLDivElement | null>(null)
const thumbnailRefs = ref<Map<string, HTMLDivElement>>(new Map())
const attachedTrackElements: { track: Track; element: HTMLMediaElement }[] = []
const hangingUpRef = ref(false)

// Layout: speaker (main+thumbnails) | gallery (equal grid)
const layoutMode = ref<'speaker' | 'gallery'>('speaker')
const pinnedIdentity = ref<string | null>(null)
const dominantSpeakerIdentity = ref<string | null>(null)
const lastRenderedMainKey = ref<string | null>(null)

function setThumbRef(key: string, el: any) {
  const next = new Map(thumbnailRefs.value)
  if (el) {
    const div = Array.isArray(el) ? el[0] : el
    if (div) next.set(key, div as HTMLDivElement)
  } else {
    next.delete(key)
  }
  thumbnailRefs.value = next
}

let elapsedTimer: ReturnType<typeof setInterval> | null = null
let transcriptionPollTimer: ReturnType<typeof setInterval> | null = null
let chatPollTimer: ReturnType<typeof setInterval> | null = null
const activeSpeakerDebounceTimerRef = ref<ReturnType<typeof setTimeout> | null>(null)
let updateVideoItemsDebounceTimer: ReturnType<typeof setTimeout> | null = null

function formatDuration(sec: number): string {
  if (sec >= 3600) {
    const h = Math.floor(sec / 3600)
    const m = Math.floor((sec % 3600) / 60)
    const s = sec % 60
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
}

function toWsUrl(url: string): string {
  let s = (url || '').trim()
  if (!s) return ''
  if (s.startsWith('wss://') || s.startsWith('ws://')) return s
  if (s.startsWith('https://')) return 'wss://' + s.slice(8)
  if (s.startsWith('http://')) return 'ws://' + s.slice(7)
  return s
}

function updateVideoItemsImmediate() {
  const r = room.value
  if (!r) {
    videoItems.value = []
    return
  }
  const items: VideoItem[] = []
  const localPart = r.localParticipant

  // Screen share first (main view)
  for (const [, remote] of r.remoteParticipants) {
    for (const [, pub] of remote.videoTrackPublications) {
      if (pub.source === Track.Source.ScreenShare && pub.track) {
        items.push({
          key: `screen-${remote.identity}-${pub.trackSid}`,
          participantIdentity: remote.identity,
          trackSid: pub.trackSid,
          isLocal: false,
          isScreenShare: true,
          label: remote.name || remote.identity
        })
      }
    }
  }
  if (localPart) {
    for (const [, pub] of localPart.videoTrackPublications) {
      if (pub.source === Track.Source.ScreenShare && pub.track) {
        items.push({
          key: `screen-local-${pub.trackSid}`,
          participantIdentity: localPart.identity,
          trackSid: pub.trackSid,
          isLocal: true,
          isScreenShare: true,
          label: t('hr.meeting.you')
        })
      }
    }
  }

  // Then camera videos
  const addCamera = (identity: string, trackSid: string, isLocal: boolean, name?: string) => {
    items.push({
      key: `cam-${identity}-${trackSid}`,
      participantIdentity: identity,
      trackSid,
      isLocal,
      isScreenShare: false,
      label: isLocal ? t('hr.meeting.you') : (name || identity)
    })
  }
  if (localPart) {
    for (const [, pub] of localPart.videoTrackPublications) {
      if (pub.source === Track.Source.Camera && pub.track) {
        addCamera(localPart.identity, pub.trackSid, true)
      }
    }
  }
  for (const [, remote] of r.remoteParticipants) {
    for (const [, pub] of remote.videoTrackPublications) {
      if (pub.source === Track.Source.Camera && pub.track) {
        addCamera(remote.identity, pub.trackSid, false, remote.name)
      }
    }
  }

  // Audio-only participants
  const hasVideo = new Set(items.map((i) => i.participantIdentity))
  if (localPart && !hasVideo.has(localPart.identity)) {
    items.push({
      key: `audio-local`,
      participantIdentity: localPart.identity,
      isLocal: true,
      isScreenShare: false,
      label: t('hr.meeting.you')
    })
  }
  for (const [, remote] of r.remoteParticipants) {
    if (!hasVideo.has(remote.identity)) {
      items.push({
        key: `audio-${remote.identity}`,
        participantIdentity: remote.identity,
        isLocal: false,
        isScreenShare: false,
        label: remote.name || remote.identity
      })
    }
  }

  /** 商业级：按优先级排序并限制渲染数量 */
  const priority = (item: VideoItem) => {
    if (item.isScreenShare) return 0
    if (item.participantIdentity === pinnedIdentity.value) return 1
    if (item.participantIdentity === hostIdentity.value) return 2
    if (item.participantIdentity === dominantSpeakerIdentity.value) return 3
    if (participantRaiseHandMap.value[item.participantIdentity]) return 4
    return 5
  }
  items.sort((a, b) => priority(a) - priority(b))
  videoItems.value = items.slice(0, MAX_RENDERED_VIDEOS)

  // Sync participantRaiseHandMap from all participants (for initial load and remote join)
  const r2 = room.value
  if (r2) {
    const map = { ...participantRaiseHandMap.value }
    if (r2.localParticipant) {
      map[r2.localParticipant.identity] = raiseHand.value
    }
    for (const [, p] of r2.remoteParticipants) {
      map[p.identity] = p.attributes?.raiseHand === 'true' || p.attributes?.raisedHand === 'true'
    }
    participantRaiseHandMap.value = map
  }

  nextTick(() => renderVideoLayout())
}

function updateVideoItems() {
  if (updateVideoItemsDebounceTimer) clearTimeout(updateVideoItemsDebounceTimer)
  updateVideoItemsDebounceTimer = setTimeout(() => {
    updateVideoItemsDebounceTimer = null
    updateVideoItemsImmediate()
  }, 80)
}

/** 商业级：计算应订阅视频的 participant identity 集合（优先级：屏幕共享 > 主讲 > 发言人 > 置顶 > 举手 > 补足至 N） */
function getIdentitiesToSubscribeVideo(): Set<string> {
  const r = room.value
  if (!r) return new Set()
  const localId = r.localParticipant?.identity
  const want = new Set<string>()
  if (localId) want.add(localId)

  const remotes = Array.from(r.remoteParticipants.values())
  const hasScreenShare = (p: { videoTrackPublications: Map<string, { source: string }> }) =>
    Array.from(p.videoTrackPublications.values()).some((pub) => pub.source === Track.Source.ScreenShare)

  remotes.forEach((p) => {
    if (hasScreenShare(p)) want.add(p.identity)
  })
  if (hostIdentity.value) want.add(hostIdentity.value)
  if (dominantSpeakerIdentity.value) want.add(dominantSpeakerIdentity.value)
  if (pinnedIdentity.value) want.add(pinnedIdentity.value)
  remotes.forEach((p) => {
    if (p.attributes?.raiseHand === 'true' || p.attributes?.raisedHand === 'true') want.add(p.identity)
  })
  remotes.forEach((p) => {
    if (want.size >= MAX_SUBSCRIBED_VIDEOS) return
    if (!want.has(p.identity)) want.add(p.identity)
  })
  return want
}

/** 商业级：选择性订阅 - 仅订阅需要展示的视频轨道，音频始终订阅以听到所有人 */
function applySelectiveSubscription() {
  const r = room.value
  if (!r) return
  const wantVideo = getIdentitiesToSubscribeVideo()

  const processParticipant = (participant: {
    identity: string
    videoTrackPublications: Map<string, { source: string; setSubscribed: (v: boolean) => void }>
    audioTrackPublications: Map<string, { setSubscribed: (v: boolean) => void }>
  }) => {
    participant.audioTrackPublications?.forEach((pub) => {
      try {
        pub.setSubscribed(true)
      } catch {}
    })
    participant.videoTrackPublications?.forEach((pub) => {
      const isScreenShare = pub.source === Track.Source.ScreenShare
      const shouldSub = isScreenShare || wantVideo.has(participant.identity)
      try {
        pub.setSubscribed(shouldSub)
      } catch {}
    })
  }

  if (r.localParticipant) processParticipant(r.localParticipant as any)
  r.remoteParticipants.forEach((p) => processParticipant(p as any))
}

function handleTileClick(item: VideoItem) {
  // Toggle pin: click same = unpin, click other = pin
  if (pinnedIdentity.value === item.participantIdentity) {
    pinnedIdentity.value = null
  } else {
    pinnedIdentity.value = item.participantIdentity
  }
  nextTick(() => renderVideoLayout())
}

function toggleLayoutMode() {
  layoutMode.value = layoutMode.value === 'speaker' ? 'gallery' : 'speaker'
  nextTick(() => renderVideoLayout())
}

watch(layoutMode, () => nextTick(() => renderVideoLayout()))

/** 商业级：发言人/置顶变化时重新应用选择性订阅 */
watch([dominantSpeakerIdentity, pinnedIdentity], () => {
  applySelectiveSubscription()
  nextTick(() => updateVideoItems())
}, { deep: true })

function detachAll() {
  for (const { track, element } of attachedTrackElements) {
    try {
      track.detach(element)
    } catch {}
  }
  attachedTrackElements.length = 0
}

function attachTrackToContainer(track: Track, container: HTMLElement, item: VideoItem): boolean {
  try {
    const el = track.attach() as HTMLVideoElement
    if (el) {
      el.autoplay = true
      el.playsInline = true
      el.muted = item.isLocal
      el.className = 'video-element'
      attachedTrackElements.push({ track, element: el })
      container.appendChild(el)
      return true
    }
  } catch {}
  return false
}

function createPlaceholder(label: string): HTMLElement {
  const placeholder = document.createElement('div')
  placeholder.className = 'video-placeholder'
  const icon = document.createElement('span')
  icon.className = 'avatar-icon'
  icon.textContent = '👤'
  const lbl = document.createElement('span')
  lbl.className = 'label'
  lbl.textContent = label
  placeholder.appendChild(icon)
  placeholder.appendChild(lbl)
  return placeholder
}

function renderVideoLayout() {
  lastRenderedMainKey.value = mainViewItem.value?.key ?? null
  detachAll()
  if (layoutMode.value === 'speaker') {
    renderSpeakerView()
  } else {
    renderGalleryView()
  }
}

function renderSpeakerView() {
  const main = mainVideoRef.value
  const r = room.value
  if (!main || !r) return

  main.innerHTML = ''
  const mainItem = mainViewItem.value
  if (mainItem) {
    const track = findTrackForItem(mainItem)
    if (track) {
      if (!attachTrackToContainer(track, main, mainItem)) {
        main.appendChild(createPlaceholder(mainItem.label))
      }
    } else {
      main.appendChild(createPlaceholder(mainItem.label))
    }
  }

  // Thumbnails
  const thumbs = thumbnailRefs.value
  for (const item of thumbnailItems.value) {
    const container = thumbs.get(item.key)
    if (!container) continue
    const inner = container.querySelector('.thumbnail-inner') as HTMLElement
    if (!inner) continue
    inner.innerHTML = ''
    const track = findTrackForItem(item)
    if (track) {
      if (!attachTrackToContainer(track, inner, item)) {
        inner.appendChild(createPlaceholder(item.label))
      }
    } else {
      inner.appendChild(createPlaceholder(item.label))
    }
  }
}

function renderGalleryView() {
  const grid = galleryGridRef.value
  if (!grid) return
  const r = room.value
  if (!r) return

  grid.innerHTML = ''
  const items = videoItems.value

  const isSingle = items.length === 1
  for (const item of items) {
    const wrap = document.createElement('div')
    wrap.className = 'video-tile' + (item.isScreenShare ? ' video-pinned' : '') + (isSingle ? ' video-tile--single' : '')

    const track = findTrackForItem(item)
    if (track) {
      if (!attachTrackToContainer(track, wrap, item)) {
        wrap.appendChild(createPlaceholder(item.label))
      }
      const label = document.createElement('div')
      label.className = 'video-label'
      const labelText = item.isLocal ? t('hr.meeting.you') : item.label
      const isRaised = item.isLocal ? raiseHand.value : !!participantRaiseHandMap.value[item.participantIdentity]
      label.textContent = isRaised ? `${labelText} ✋` : labelText
      wrap.appendChild(label)
    } else {
      wrap.appendChild(createPlaceholder(item.label))
    }
    grid.appendChild(wrap)
  }
}

function findTrackForItem(item: VideoItem): Track | null {
  const r = room.value
  if (!r) return null
  const participant = item.isLocal ? r.localParticipant : r.getParticipantByIdentity(item.participantIdentity)
  if (!participant) return null
  for (const [, pub] of participant.videoTrackPublications) {
    if (!pub.track) continue
    const matchSid = item.trackSid && pub.trackSid === item.trackSid
    const matchSource =
      (item.isScreenShare && pub.source === Track.Source.ScreenShare) ||
      (!item.isScreenShare && pub.source === Track.Source.Camera)
    if (matchSid || matchSource) return pub.track
  }
  return null
}

async function connect() {
  if (!roomName.value || !token.value || !serverUrl.value) {
    state.value = 'error'
    errorMessage.value = t('hr.meeting.missingParams')
    return
  }

  if (!isBrowserSupported()) {
    state.value = 'unsupported'
    return
  }

  // Request media permissions before connect - fixes "could not establish pc connection"
  // when browser blocks WebRTC silently (Chrome/Safari/Firefox)
  try {
    const permStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true })
    permStream.getTracks().forEach((t) => t.stop())
  } catch (permErr: any) {
    const msg = permErr?.message || String(permErr)
    if (msg.includes('Permission') || msg.includes('denied')) {
      state.value = 'error'
      errorMessage.value = t('hr.meeting.permissionDenied')
      return
    }
    if (msg.includes('NotFound') || msg.includes('not found')) {
      state.value = 'error'
      errorMessage.value = t('hr.meeting.deviceNotFound')
      return
    }
    // Other errors (e.g. InsecureContext) - continue to connect
  }

  state.value = 'connecting'
  errorMessage.value = ''
  reconnecting.value = false

  const r = new Room({
    adaptiveStream: true,
    dynacast: true,
    videoCaptureDefaults: {
      resolution: VideoPresets.h720.resolution
    },
    // 混合音频到 Web Audio，改善浏览器自动播放策略导致的无声问题
    webAudioMix: true
  })

  room.value = r

  r.on(RoomEvent.TrackPublished, (publication, participant) => {
    if (!participant || !publication) return
    const wantVideo = getIdentitiesToSubscribeVideo()
    const isVideo = publication.kind === 'video'
    const isScreenShare = publication.source === Track.Source.ScreenShare
    if (isVideo) {
      const shouldSub = isScreenShare || wantVideo.has(participant.identity)
      try { (publication as any).setSubscribed(shouldSub) } catch {}
    } else {
      try { (publication as any).setSubscribed(true) } catch {}
    }
  })
  r.on(RoomEvent.TrackSubscribed, () => updateVideoItems())
  r.on(RoomEvent.TrackUnsubscribed, () => updateVideoItems())
  r.on(RoomEvent.LocalTrackPublished, () => {
    updateVideoItems()
    screenShareEnabled.value = r.localParticipant?.isScreenShareEnabled ?? false
  })
  r.on(RoomEvent.LocalTrackUnpublished, () => {
    updateVideoItems()
    screenShareEnabled.value = r.localParticipant?.isScreenShareEnabled ?? false
  })
  r.on(RoomEvent.ParticipantConnected, () => updateVideoItems())
  r.on(RoomEvent.ParticipantDisconnected, (participant) => {
    if (pinnedIdentity.value === participant?.identity) {
      pinnedIdentity.value = null
    }
    const next = { ...participantRaiseHandMap.value }
    delete next[participant?.identity ?? '']
    participantRaiseHandMap.value = next
    updateVideoItems()
  })

  r.on(RoomEvent.ParticipantAttributesChanged, (changed, participant) => {
    if (changed && participant && ('raiseHand' in changed || 'raisedHand' in changed)) {
      const next = { ...participantRaiseHandMap.value }
      next[participant.identity] = participant.attributes?.raiseHand === 'true' || participant.attributes?.raisedHand === 'true'
      participantRaiseHandMap.value = next
      applySelectiveSubscription()
      if (layoutMode.value === 'gallery') nextTick(() => renderVideoLayout())
    }
  })

  r.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
    const first = speakers?.[0]
    dominantSpeakerIdentity.value = first?.identity ?? null
    if (layoutMode.value === 'speaker' && !pinnedIdentity.value) {
      if (activeSpeakerDebounceTimerRef.value) clearTimeout(activeSpeakerDebounceTimerRef.value)
      activeSpeakerDebounceTimerRef.value = setTimeout(() => {
        activeSpeakerDebounceTimerRef.value = null
        const nextMain = mainViewItem.value
        const nextKey = nextMain?.key ?? null
        if (nextKey !== lastRenderedMainKey.value) {
          lastRenderedMainKey.value = nextKey
          nextTick(() => renderVideoLayout())
        }
      }, 400)
    }
  })

  r.on(RoomEvent.AudioPlaybackStatusChanged, () => {
    canPlaybackAudio.value = r.canPlaybackAudio
  })

  r.on(RoomEvent.ConnectionQualityChanged, (quality, participant) => {
    if (participant?.identity === r.localParticipant?.identity) {
      connectionQuality.value = quality ?? -1
    }
  })

  r.on(RoomEvent.Reconnecting, () => {
    reconnecting.value = true
  })
  r.on(RoomEvent.Reconnected, () => {
    reconnecting.value = false
  })

  r.on(RoomEvent.MediaDevicesError, (error) => {
    const msg = error?.message || String(error)
    if (msg.includes('Permission') || msg.includes('denied')) {
      errorMessage.value = t('hr.meeting.permissionDenied')
    } else if (msg.includes('NotFound') || msg.includes('not found')) {
      errorMessage.value = t('hr.meeting.deviceNotFound')
    } else {
      errorMessage.value = msg
    }
  })

  r.on(RoomEvent.Disconnected, (reason?: unknown) => {
    if (state.value === 'connected' && !hangingUpRef.value) {
      state.value = 'error'
      stopPollTimers()
      const reasonStr = reason != null ? String(reason) : ''
      errorMessage.value = t('hr.meeting.connectFailed') + (reasonStr ? ': ' + reasonStr : '')
    }
  })

  const CONNECT_TIMEOUT_MS = 20000
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  try {
    const wsUrl = toWsUrl(serverUrl.value)
    if (!wsUrl) {
      state.value = 'error'
      errorMessage.value = t('hr.meeting.missingParams') + ' (serverUrl)'
      return
    }
    timeoutId = setTimeout(() => {
      if (state.value === 'connecting') {
        state.value = 'error'
        errorMessage.value = t('hr.meeting.connectTimeout') || '连接超时，请检查网络或稍后重试'
      }
    }, CONNECT_TIMEOUT_MS)
    await r.prepareConnection(wsUrl, token.value)
    await r.connect(wsUrl, token.value, {
      autoSubscribe: false,
      peerConnectionTimeout: 25000,
      websocketTimeout: 15000,
      maxRetries: 2
    })
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
    state.value = 'connected'
    canPlaybackAudio.value = r.canPlaybackAudio
    connectionQuality.value = r.localParticipant?.connectionQuality ?? -1
    elapsedSeconds.value = 0
    elapsedTimer = setInterval(() => {
      elapsedSeconds.value++
    }, 1000)
    // 按 LiveKit 文档：连接后需显式启用摄像头和麦克风才能发布轨道
    try {
      await r.localParticipant?.setMicrophoneEnabled(true)
    } catch {}
    micEnabled.value = r.localParticipant?.isMicrophoneEnabled ?? true
    try {
      await r.localParticipant?.setCameraEnabled(true)
    } catch {}
    cameraEnabled.value = r.localParticipant?.isCameraEnabled ?? true
    // 同步所有参与者的举手状态
    const raiseMap: Record<string, boolean> = {}
    if (r.localParticipant) {
      raiseMap[r.localParticipant.identity] = raiseHand.value
    }
    for (const [, p] of r.remoteParticipants) {
      raiseMap[p.identity] = p.attributes?.raiseHand === 'true' || p.attributes?.raisedHand === 'true'
    }
    participantRaiseHandMap.value = raiseMap
    if (meetingId.value) {
      const meeting = await OnlineMeetingApi.get(meetingId.value).catch(() => null)
      isHost.value = !!meeting && meeting.organizerId === (userStore.getUser?.id ?? 0)
      hostIdentity.value = meeting?.organizerId ? `admin:${meeting.organizerId}` : null
      startTranscriptionPoll()
      startChatPoll()
    }
    applySelectiveSubscription()
    await nextTick()
    updateVideoItems()
  } catch (e: any) {
    if (timeoutId) clearTimeout(timeoutId)
    state.value = 'error'
    const rawMsg = e?.message || String(e) || ''
    const isPcConnection = /pc connection|establish.*connection|ice failed/i.test(rawMsg)
    if (isPcConnection) {
      errorMessage.value = t('hr.meeting.pcConnectionFailed') + '\n' + t('hr.meeting.pcConnectionHint')
    } else {
      errorMessage.value = rawMsg || t('hr.meeting.connectFailed')
    }
  }
}

function handleStartAudio() {
  try {
    room.value?.startAudio()
  } catch {}
  canPlaybackAudio.value = true
}

function handleSkipAudio() {
  canPlaybackAudio.value = true
}

async function toggleMic() {
  const r = room.value
  if (!r?.localParticipant) return
  try {
    await r.localParticipant.setMicrophoneEnabled(!micEnabled.value)
    micEnabled.value = r.localParticipant.isMicrophoneEnabled
  } catch (e: any) {
    const msg = e?.message || t('hr.meeting.micToggleFailed')
    errorMessage.value = msg
    message.error(msg)
  }
}

async function toggleCamera() {
  const r = room.value
  if (!r?.localParticipant) return
  try {
    await r.localParticipant.setCameraEnabled(!cameraEnabled.value)
    cameraEnabled.value = r.localParticipant.isCameraEnabled
  } catch (e: any) {
    const msg = e?.message || t('hr.meeting.cameraToggleFailed')
    errorMessage.value = msg
    message.error(msg)
  }
}

async function toggleScreenShare() {
  const r = room.value
  if (!r?.localParticipant) return
  try {
    await r.localParticipant.setScreenShareEnabled(!screenShareEnabled.value)
    screenShareEnabled.value = r.localParticipant.isScreenShareEnabled
  } catch (e: any) {
    if (!String(e?.message || '').includes('cancel')) {
      errorMessage.value = e?.message || t('hr.meeting.screenShareFailed')
    }
  }
}

function isParticipantRaisedHand(item: { isLocal: boolean; participantIdentity: string }): boolean {
  if (item.isLocal) return raiseHand.value
  return !!participantRaiseHandMap.value[item.participantIdentity]
}

function toggleRaiseHand() {
  raiseHand.value = !raiseHand.value
  const identity = room.value?.localParticipant?.identity
  if (identity) {
    participantRaiseHandMap.value = { ...participantRaiseHandMap.value, [identity]: raiseHand.value }
  }
  try {
    room.value?.localParticipant?.setAttributes({ raiseHand: String(raiseHand.value) })
    message.success(raiseHand.value ? t('hr.meeting.raiseHand') : t('hr.meeting.lowerHand'))
    if (layoutMode.value === 'gallery') nextTick(() => renderVideoLayout())
  } catch (e) {
    message.error(t('hr.meeting.raiseHandFailed'))
  }
}

const moreMenuOpen = ref(false)

onClickOutside(moreMenuWrapRef, () => {
  moreMenuOpen.value = false
})
onClickOutside(chatEmojiWrapRef, () => {
  showEmojiPanel.value = false
})
watch(chatDrawer, (open) => {
  if (!open) showEmojiPanel.value = false
})

function handleMoreOption(cmd: string) {
  moreMenuOpen.value = false
  if (cmd === 'subtitles') {
    showSubtitles.value = !showSubtitles.value
  } else if (cmd === 'raiseHand') {
    toggleRaiseHand()
  } else if (cmd === 'recording') {
    toggleRecording()
  } else if (cmd === 'invite') {
    inviteUserSelectRef.value?.open(0, [])
  }
}

async function toggleRecording() {
  if (!meetingId.value) return
  try {
    if (recordingActive.value) {
      await OnlineMeetingApi.stopRecording(meetingId.value, recordingEgressId.value)
      recordingActive.value = false
      recordingEgressId.value = ''
      message.success(t('hr.meeting.stopRecording'))
    } else {
      const res = await OnlineMeetingApi.startRecording(meetingId.value) as { egressId?: string; egress_id?: string }
      recordingEgressId.value = res?.egressId ?? res?.egress_id ?? ''
      recordingActive.value = true
      message.success(t('hr.meeting.startRecording'))
    }
  } catch (e: any) {
    const msg = e?.message || t('hr.meeting.recordingFailed')
    errorMessage.value = msg
    message.error(msg)
  }
}

async function muteParticipant(identity: string) {
  if (!meetingId.value) return
  try {
    await OnlineMeetingApi.muteParticipant(meetingId.value, identity)
  } catch {}
}

async function removeParticipant(identity: string) {
  if (!meetingId.value) return
  try {
    await OnlineMeetingApi.removeParticipant(meetingId.value, identity)
  } catch {}
}

function stopPollTimers() {
  if (transcriptionPollTimer) {
    clearInterval(transcriptionPollTimer)
    transcriptionPollTimer = null
  }
  if (chatPollTimer) {
    clearInterval(chatPollTimer)
    chatPollTimer = null
  }
}

function startTranscriptionPoll() {
  if (transcriptionPollTimer) clearInterval(transcriptionPollTimer)
  transcriptionPollTimer = setInterval(async () => {
    if (!meetingId.value || !showSubtitles.value) return
    try {
      const list = await OnlineMeetingApi.getTranscriptions(meetingId.value)
      const arr = Array.isArray(list) ? list : []
      const latest = arr.filter((l: any) => l?.textMainLang || l?.textOriginal).slice(-3)
      subtitleText.value = latest.map((l: any) => l.textMainLang || l.textOriginal).join(' ') || ''
    } catch {}
  }, 2500)
}

function startChatPoll() {
  if (chatPollTimer) clearInterval(chatPollTimer)
  chatPollTimer = setInterval(async () => {
    if (!meetingId.value) return
    try {
      const list = await OnlineMeetingApi.getChatMessages(meetingId.value, lastChatId.value, 20)
      if (Array.isArray(list) && list.length) {
        const existingIds = new Set(chatMessages.value.filter((x) => x.id > 0).map((x) => x.id))
        for (const m of list) {
          const id = Number(m?.id ?? 0) || 0
          if (existingIds.has(id)) continue
          existingIds.add(id)
          const content = m?.content ?? ''
          // Replace optimistic message with same content
          const optIdx = chatMessages.value.findIndex((x) => x.id < 0 && x.content === content)
          if (optIdx >= 0) chatMessages.value.splice(optIdx, 1)
          const senderName = m?.senderName ?? m?.sender_name
          const msgType = m?.msgType ?? m?.msg_type
          const attachmentUrl = m?.attachmentUrl ?? m?.attachment_url
          const attachmentName = m?.attachmentName ?? m?.attachment_name
          const attachmentSize = m?.attachmentSize ?? m?.attachment_size
          const attachmentMime = m?.attachmentMime ?? m?.attachment_mime
          if (id > lastChatId.value) lastChatId.value = id
          chatMessages.value.push({
            id,
            senderName,
            content,
            msgType,
            attachmentUrl,
            attachmentName,
            attachmentSize,
            attachmentMime
          })
          if (!chatDrawer.value) unreadChatCount.value++
          const displayContent =
            msgType === 'IMAGE' ? '[图片]' : msgType === 'FILE' ? (attachmentName || '[文件]') : content
          danmakuText.value = `${senderName || 'User'}: ${displayContent}`
          if (danmakuTimer.value) clearTimeout(danmakuTimer.value)
          danmakuTimer.value = setTimeout(() => {
            danmakuText.value = ''
          }, 5000)
        }
        nextTick(() => {
          chatListRef.value?.scrollTo({ top: chatListRef.value!.scrollHeight, behavior: 'smooth' })
        })
      }
    } catch {}
  }, 2000)
}

function onChatOpened() {
  unreadChatCount.value = 0
}

function getAttachmentUrl(url: string): string {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  const base = import.meta.env.VITE_BASE_URL || ''
  return base + (url.startsWith('/') ? url : '/' + url)
}

function triggerFileInput() {
  fileInputRef.value?.click()
}

function onEmojiPress(emoji: string) {
  chatInput.value += emoji
  showEmojiPanel.value = false
}

async function handleFileChange(e: Event) {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  target.value = ''
  if (!file || !meetingId.value || chatSending.value) return
  const isImage = file.type?.startsWith('image/')
  const maxSize = isImage ? MAX_IMAGE_SIZE : MAX_FILE_SIZE
  if (file.size > maxSize) {
    message.error(t('hr.meeting.chatFileTooBig'))
    return
  }
  chatSending.value = true
  try {
    const uploadRes = await OnlineMeetingApi.uploadChatFile(meetingId.value, file)
    if (!uploadRes?.url) throw new Error('Upload failed')
    await OnlineMeetingApi.sendChatMessage(meetingId.value, isImage ? '' : file.name, {
      msgType: isImage ? 'IMAGE' : 'FILE',
      attachmentUrl: uploadRes.url,
      attachmentName: uploadRes.name,
      attachmentSize: uploadRes.size,
      attachmentMime: uploadRes.mimeType
    })
    const list = await OnlineMeetingApi.getChatMessages(meetingId.value, undefined, 100)
    chatMessages.value = list
  } catch (err: any) {
    message.error(err?.message || t('hr.meeting.chatSendFailed'))
  } finally {
    chatSending.value = false
  }
}

async function sendChat() {
  const text = chatInput.value.trim()
  if (!meetingId.value || !text) return
  const senderName = userStore.getUser?.nickname || userStore.getUser?.username || t('hr.meeting.you')
  const tempId = -Date.now()
  chatMessages.value.push({
    id: tempId,
    senderName,
    content: text
  })
  chatInput.value = ''
  nextTick(() => chatListRef.value?.scrollTo({ top: chatListRef.value!.scrollHeight, behavior: 'smooth' }))
  try {
    await OnlineMeetingApi.sendChatMessage(meetingId.value, text)
  } catch (e: any) {
    chatMessages.value = chatMessages.value.filter((m) => m.id !== tempId)
    chatInput.value = text
    message.error(e?.message || t('hr.meeting.chatSendFailed'))
  }
}

function handleInviteConfirm(_: unknown, userList: { id: number }[]) {
  if (!meetingId.value || !userList?.length) return
  OnlineMeetingApi.inviteParticipants(meetingId.value, userList.map((u) => u.id))
    .then(() => message.success(t('hr.meeting.inviteSuccess')))
    .catch((e: any) => message.error(e?.message || t('hr.meeting.inviteFailed')))
}

async function handleHangUp() {
  hangingUpRef.value = true
  const r = room.value
  if (r) {
    try {
      r.localParticipant?.trackPublications.forEach((pub) => pub.track?.stop?.())
      await r.localParticipant?.setMicrophoneEnabled(false)
      await r.localParticipant?.setCameraEnabled(false)
      await r.disconnect(true)
    } catch {}
    room.value = null
  }
  if (elapsedTimer) {
    clearInterval(elapsedTimer)
    elapsedTimer = null
  }
  if (meetingId.value) {
    try {
      await OnlineMeetingApi.leave(meetingId.value)
    } catch {}
  }
  window.close()
  if (!window.closed) {
    window.history.back()
  }
}

function handleRetry() {
  state.value = 'idle'
  const oldRoom = room.value
  if (oldRoom) {
    oldRoom.disconnect(true).catch(() => {})
    room.value = null
  }
  connect()
}

function handleGoBack() {
  window.close()
  if (!window.closed) {
    router.push('/hr/meeting/online')
  }
}

onMounted(() => {
  connect()
})

onUnmounted(() => {
  if (elapsedTimer) clearInterval(elapsedTimer)
  if (transcriptionPollTimer) clearInterval(transcriptionPollTimer)
  if (chatPollTimer) clearInterval(chatPollTimer)
  if (danmakuTimer.value) clearTimeout(danmakuTimer.value)
  if (activeSpeakerDebounceTimerRef.value) {
    clearTimeout(activeSpeakerDebounceTimerRef.value)
    activeSpeakerDebounceTimerRef.value = null
  }
  if (updateVideoItemsDebounceTimer) {
    clearTimeout(updateVideoItemsDebounceTimer)
    updateVideoItemsDebounceTimer = null
  }
  for (const { track, element } of attachedTrackElements) {
    try {
      track.detach(element)
    } catch {}
  }
  attachedTrackElements.length = 0
  const r = room.value
  if (r) {
    r.disconnect(true).catch(() => {})
  }
})
</script>

<style scoped lang="scss">
.meeting-room-page {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  min-width: 100vw;
  min-height: 100vh;
  background: #0d1117;
  color: #fff;
  display: flex;
  flex-direction: column;
  z-index: 9999;
  overflow: hidden;
}

.connecting-overlay,
.audio-overlay,
.reconnecting-overlay,
.error-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.9);
  z-index: 10;
}


.pulse-rings {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.3);
  animation: pulse 1.5s ease-out infinite;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 0.6;
  }
  100% {
    transform: scale(2);
    opacity: 0;
  }
}

.connecting-content,
.error-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.status-text,
.text,
.error-text {
  margin-top: 16px;
  font-size: 14px;
  color: #8b949e;
}

.error-text {
  white-space: pre-line;
  max-width: 360px;
  line-height: 1.5;
}

.status-hint {
  margin-top: 8px;
  font-size: 12px;
  color: #6e7681;
}

.error-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.audio-overlay .text {
  margin-bottom: 16px;
  color: #e6edf3;
}

.audio-overlay-actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}

.video-empty-hint {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #8b949e;
  font-size: 14px;
  text-align: center;
  pointer-events: none;
}

.room-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  position: relative;
  width: 100%;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  background: rgba(0, 0, 0, 0.4);
  flex-shrink: 0;

  @media (max-height: 600px), (max-width: 480px) {
    padding: 6px 12px;
  }

  .title {
    font-size: 16px;
    font-weight: 600;
  }

  .top-right {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 13px;
    color: #8b949e;
  }

  .participant-count.clickable {
    cursor: pointer;
    padding: 6px 12px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.08);
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .participant-count.clickable:hover {
    background: rgba(255, 255, 255, 0.15);
  }
  .participant-icon {
    font-size: 14px;
  }
}

/* 举手悬浮 — 浮在视频上方，不占布局空间 */
.raised-hand-float {
  position: absolute;
  top: 56px;
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  background: rgba(0, 0, 0, 0.75);
  border: 1px solid rgba(250, 204, 21, 0.5);
  border-radius: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.4);
  z-index: 10;
  pointer-events: none;
}
.raised-hand-float-icon {
  font-size: 22px;
  line-height: 1;
}
.raised-hand-float-text {
  font-size: 13px;
  color: #facc15;
  font-weight: 500;
}

.quality-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  &.quality-excellent {
    background: #3fb950;
  }
  &.quality-good {
    background: #a371f7;
  }
  &.quality-fair {
    background: #d29922;
  }
  &.quality-poor {
    background: #f85149;
  }
}

.video-area {
  flex: 1;
  overflow: auto;
  padding: 4px 6px;
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  width: 100%;

  &.speaker {
    padding: 2px 4px;
  }

  /* 单人时：仿腾讯会议，尽量铺满 */
  &.is-single-speaker {
    padding: 0 2px;
  }

  /* 大屏：最小留白，视频铺满 */
  @media (min-width: 1024px) {
    padding: 2px 4px;
    &.speaker {
      padding: 0 2px;
    }
    &.is-single-speaker {
      padding: 0;
    }
  }

  @media (max-height: 600px), (max-width: 480px) {
    padding: 4px;
    &.speaker {
      padding: 4px;
    }
  }
}

/* Speaker view: main + thumbnail strip */
.speaker-main-wrap {
  flex: 1;
  min-height: 120px;
  min-height: min(40vh, 240px);
  min-width: 0;
  width: 100%;
  position: relative;
  background: #161b22;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  /* 单人时：仿腾讯会议，铺满区域 */
  &.is-single {
    border-radius: 4px;
  }
}

.speaker-main {
  flex: 1;
  width: 100%;
  min-height: 0;
  position: relative;

  .video-element {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  /* 单人时：仿腾讯会议，视频填满区域（cover 裁剪填满，视角更广） */
  .speaker-main-wrap.is-single & .video-element {
    object-fit: cover;
  }
}

.main-video-label {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 8px 12px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.85));
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 6px;

  .you-badge {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.7);
  }
  .raise-hand-badge {
    font-size: 18px;
    margin-left: 4px;
    line-height: 1;
  }
}

.thumbnail-strip {
  display: flex;
  gap: 8px;
  padding: 12px 0 0;
  overflow-x: auto;
  overflow-y: hidden;
  flex-shrink: 0;
  min-height: 100px;

  @media (max-height: 600px), (max-width: 480px) {
    min-height: 72px;
    padding: 8px 0 0;
    gap: 6px;
  }
}

.thumbnail-tile {
  flex-shrink: 0;
  width: 120px;
  height: 90px;
  border-radius: 8px;
  overflow: hidden;
  background: #161b22;
  cursor: pointer;
  position: relative;
  border: 2px solid transparent;
  transition: border-color 0.2s, box-shadow 0.2s;

  @media (max-height: 600px), (max-width: 480px) {
    width: 96px;
    height: 72px;
    border-radius: 6px;
  }

  &:hover {
    border-color: rgba(255, 255, 255, 0.3);
  }

  &.is-pinned {
    border-color: var(--el-color-primary);
    box-shadow: 0 0 0 1px var(--el-color-primary);
  }
}

.thumbnail-inner {
  width: 100%;
  height: 100%;
  position: relative;

  .video-element {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.thumbnail-label {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 4px 6px;
  font-size: 11px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
  gap: 4px;

  .pin-icon {
    font-size: 12px;
    color: var(--el-color-primary);
    flex-shrink: 0;
  }
  .raise-hand-badge {
    font-size: 16px;
    flex-shrink: 0;
    line-height: 1;
  }
}

/* Gallery view */
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 10px;
  align-content: center;
  max-width: 100%;
  margin: 0 auto;
  width: 100%;
  flex: 1;
  min-height: 0;

  @media (max-width: 480px) {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 6px;
  }
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 10px;
  align-content: start;
  max-width: 100%;
  margin: 0 auto;
}

.video-tile {
  position: relative;
  background: #161b22;
  border-radius: 8px;
  overflow: hidden;
  aspect-ratio: 4/3;
  min-width: 0;

  &.video-pinned {
    grid-column: 1 / -1;
    aspect-ratio: 16/9;
  }

  /* 单人时：铺满整个区域 */
  &.video-tile--single {
    grid-column: 1 / -1;
    aspect-ratio: 16/9;
    max-width: 100%;
  }

  @media (max-width: 480px) {
    min-width: 0;
  }
}

.video-tile .video-label {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 6px 8px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.video-element {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.video-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #8b949e;

  .avatar-icon {
    font-size: 48px;
  }
  .label {
    font-size: 12px;
  }
}

.subtitle-bar {
  padding: 8px 20px;
  background: rgba(0, 0, 0, 0.5);
  font-size: 14px;
  text-align: center;
  min-height: 36px;
  flex-shrink: 0;

  @media (max-height: 600px), (max-width: 480px) {
    padding: 6px 12px;
    min-height: 28px;
    font-size: 13px;
  }
}

.control-bar {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  background: rgba(0, 0, 0, 0.4);
  position: relative;
  z-index: 5;
  flex-shrink: 0;

  @media (max-height: 600px), (max-width: 480px) {
    padding: 10px 16px;
    gap: 8px;
  }
}
.control-bar > * {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
}

.meeting-more-wrap {
  position: relative;
  display: inline-flex;
}
.meeting-more-menu {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  min-width: 160px;
  padding: 4px 0;
  background: #161b22;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  z-index: 2000;
}
.meeting-more-item {
  display: flex;
  align-items: center;
  padding: 8px 14px;
  color: #e6edf3;
  cursor: pointer;
  font-size: 14px;
  white-space: nowrap;
}
.meeting-more-item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}
.meeting-more-wrap .control-btn.is-active {
  background: var(--el-fill-color-light);
  border-color: var(--el-border-color);
}

.control-btn {
  position: relative;
}
.control-btn :deep(.el-icon) {
  font-size: 18px;
}

.icon-with-slash-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
}
.icon-with-slash-wrap .icon-slash {
  position: absolute;
  top: 53%;
  left: 32%;
  width: 120%;
  height: 2px;
  background: currentColor;
  transform: translate(-50%, -50%) rotate(-45deg);
  opacity: 0.95;
  pointer-events: none;
}
.control-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  font-size: 10px;
  line-height: 16px;
  text-align: center;
  background: var(--el-color-danger);
  color: #fff;
  border-radius: 8px;
}


.danmaku-bar {
  position: absolute;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 16px;
  background: rgba(0, 0, 0, 0.7);
  border-radius: 8px;
  font-size: 14px;
  max-width: 80%;
  text-align: center;
  z-index: 5;
}

.danmaku-enter-active,
.danmaku-leave-active {
  transition: opacity 0.3s;
}
.danmaku-enter-from,
.danmaku-leave-to {
  opacity: 0;
}


.participants-list {
  padding: 16px;
  background: #0d1117;
}
.participants-empty {
  padding: 24px 16px;
  color: #8b949e;
  font-size: 15px;
  text-align: center;
}
.participant-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-radius: 10px;
  margin-bottom: 10px;
  background: #161b22;

  .name {
    font-size: 16px;
    font-weight: 500;
    color: #f0f6fc;
  }
  .participant-actions {
    display: flex;
    gap: 6px;
  }
}
.participant-item :deep(.el-tag) {
  background: rgba(88, 166, 255, 0.2);
  color: #58a6ff;
  border: none;
}

.chat-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #0d1117;
}
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #0d1117;
}
.chat-message {
  margin-bottom: 16px;
  padding: 12px 14px;
  border-radius: 10px;
  background: #161b22;
  font-size: 15px;
  line-height: 1.6;

  .sender {
    color: #58a6ff;
    font-weight: 600;
    margin-right: 8px;
  }
  .content {
    color: #f0f6fc;
  }
}
.chat-msg-image {
  max-width: 200px;
  max-height: 150px;
  border-radius: 8px;
  margin: 4px 0;
  display: block;
}
.chat-file-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}
.chat-file-icon {
  font-size: 20px;
  color: #58a6ff;
}
.chat-file-name {
  flex: 1;
  color: #f0f6fc;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.chat-download-link {
  margin-left: 8px;
}
.chat-emoji-wrap {
  position: relative;
  display: inline-flex;
}
.chat-emoji-menu {
  position: absolute;
  bottom: calc(100% + 20px);
  left: -20px;
  background: #161b22;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  z-index: 2000;
}
.chat-emoji-panel {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-height: 180px;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 10px;
  width: 260px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.chat-emoji-panel::-webkit-scrollbar {
  display: none;
}
.chat-emoji-item {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  cursor: pointer;
  border-radius: 6px;
  transition: background 0.15s;
}
.chat-emoji-item:hover {
  background: rgba(88, 166, 255, 0.2);
}
.chat-input-row {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  background: #161b22;
}
.chat-input-row :deep(.el-input__wrapper) {
  background: #0d1117 !important;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.15) !important;
}
.chat-input-row :deep(.el-input__inner) {
  color: #f0f6fc !important;
}
.chat-input-row :deep(.el-input__inner::placeholder) {
  color: #8b949e !important;
}
</style>

<style lang="scss">
/* 会议侧边栏深色主题 - 全局样式（drawer 可能 teleport 到 body） */
.meeting-drawer-dark.el-drawer {
  background: #0d1117 !important;
}
.meeting-drawer-dark-header.el-drawer__header {
  color: #f0f6fc !important;
  background: #0d1117 !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12) !important;
}
.meeting-drawer-dark-header .el-drawer__title {
  color: #f0f6fc !important;
  font-weight: 600 !important;
}
.meeting-drawer-dark-header .el-drawer__close-btn {
  color: #8b949e !important;
}
.meeting-drawer-dark-header .el-drawer__close-btn:hover {
  color: #f0f6fc !important;
}
.meeting-drawer-dark-body.el-drawer__body {
  background: #0d1117 !important;
  color: #f0f6fc !important;
}

</style>
