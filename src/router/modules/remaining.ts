import { Layout } from '@/utils/routerHelper'
import OnlineMeetingSummary from '@/views/hr/meeting/online-summary/index.vue'

/**
 * title 使用 i18n key，由 useRenderMenuTitle 的 t(title) 解析多语言
 */
/**
 * redirect: noredirect        当设置 noredirect 的时候该路由在面包屑导航中不可被点击
 * name:'router-name'          设定路由的名字，一定要填写不然使用<keep-alive>时会出现各种问题
 * meta : {
 hidden: true              当设置 true 的时候该路由不会再侧边栏出现 如404，login等页面(默认 false)

 alwaysShow: true          当你一个路由下面的 children 声明的路由大于1个时，自动会变成嵌套的模式，
 只有一个时，会将那个子路由当做根路由显示在侧边栏，
 若你想不管路由下面的 children 声明的个数都显示你的根路由，
 你可以设置 alwaysShow: true，这样它就会忽略之前定义的规则，
 一直显示根路由(默认 false)

 title: 'title'            设置该路由在侧边栏和面包屑中展示的名字

 icon: 'svg-name'          设置该路由的图标

 noCache: true             如果设置为true，则不会被 <keep-alive> 缓存(默认 false)

 breadcrumb: false         如果设置为false，则不会在breadcrumb面包屑中显示(默认 true)

 affix: true               如果设置为true，则会一直固定在tag项中(默认 false)

 noTagsView: true          如果设置为true，则不会出现在tag中(默认 false)

 activeMenu: '/dashboard'  显示高亮的路由路径

 followAuth: '/dashboard'  跟随哪个路由进行权限过滤

 canTo: true               设置为true即使hidden为true，也依然可以进行路由跳转(默认 false)
 }
 **/
const remainingRouter: AppRouteRecordRaw[] = [
  // 嵌入式助手 Widget：全屏页面，不使用 Layout，可被 iframe 嵌入（无需登录）
  {
    path: '/embedded-chat/:assistantId',
    component: () => import('@/views/aiquotient/embedded/widget/index.vue'),
    name: 'AqEmbeddedWidget',
    meta: {
      title: '智能助手',
      noCache: true,
      hidden: true,
      canTo: true,
      noTagsView: true
    }
  },
  // 在线会议室：全屏页面，不使用 Layout（无侧边栏）
  {
    path: '/hr/meeting/online-room',
    component: () => import('@/views/hr/meeting/online-room/index.vue'),
    name: 'HrMeetingOnlineRoom',
    meta: {
      title: 'hr.meeting.onlineRoom',
      noCache: true,
      hidden: true,
      canTo: true,
      noTagsView: true
    }
  },
  {
    path: '/redirect',
    component: Layout,
    name: 'Redirect',
    children: [
      {
        path: '/redirect/:path(.*)',
        name: 'Redirect',
        component: () => import('@/views/Redirect/Redirect.vue'),
        meta: {}
      }
    ],
    meta: {
      hidden: true,
      noTagsView: true
    }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/index',
    name: 'Home',
    meta: {},
    children: [
      {
        path: 'index',
        component: () => import('@/views/Home/Index.vue'),
        name: 'Index',
        meta: {
          title: 'router.home',
          icon: 'ep:home-filled',
          noCache: false,
          affix: true
        }
      }
    ]
  },
  {
    path: '/user',
    component: Layout,
    name: 'UserInfo',
    meta: {
      hidden: true
    },
    children: [
      {
        path: 'profile',
        component: () => import('@/views/Profile/Index.vue'),
        name: 'Profile',
        meta: {
          canTo: true,
          hidden: true,
          noTagsView: false,
          icon: 'ep:user',
          title: 'common.profile'
        }
      },
      {
        path: 'notify-message',
        component: () => import('@/views/system/notify/my/index.vue'),
        name: 'MyNotifyMessage',
        meta: {
          canTo: true,
          hidden: true,
          noTagsView: false,
          icon: 'ep:message',
          title: 'sys.menu.myNotifyMessage'
        }
      }
    ]
  },
  {
    path: '/dict',
    component: Layout,
    name: 'dict',
    meta: {
      hidden: true
    },
    children: [
      {
        path: 'type/data/:dictType',
        component: () => import('@/views/system/dict/data/index.vue'),
        name: 'SystemDictData',
        meta: {
          title: 'sys.menu.dictData',
          noCache: true,
          hidden: true,
          canTo: true,
          icon: '',
          activeMenu: '/system/dict'
        }
      }
    ]
  },

  {
    path: '/hr',
    component: Layout,
    name: 'HrRemaining',
    meta: {
      hidden: true
    },
    children: [
      {
        path: 'meeting/online',
        component: () => import('@/views/hr/meeting/online/index.vue'),
        name: 'HrMeetingOnline',
        meta: {
          title: 'hr.meeting.onlineTitle',
          noCache: false,
          hidden: false,
          canTo: true,
          icon: 'ep:video-camera',
          activeMenu: '/hr/meeting'
        }
      },
      {
        path: 'meeting/meeting-room',
        component: () => import('@/views/hr/meeting/room/index.vue'),
        name: 'HrMeetingRoom',
        meta: {
          title: 'sys.menu.meetingRoom',
          noCache: false,
          hidden: false,
          canTo: true,
          icon: 'ep:office-building',
          activeMenu: '/hr/meeting'
        }
      },
      {
        path: 'meeting/online-summary/:id',
        component: OnlineMeetingSummary,
        name: 'HrMeetingOnlineSummary',
        meta: {
          title: 'hr.meeting.summary',
          noCache: true,
          hidden: true,
          canTo: true
        }
      },
      {
        path: 'meeting/booking',
        component: () => import('@/views/hr/meeting/booking/index.vue'),
        name: 'HrMeetingBooking',
        meta: {
          title: 'sys.menu.meetingBooking',
          noCache: false,
          hidden: false,
          canTo: true,
          icon: 'ep:calendar',
          activeMenu: '/hr/meeting'
        }
      },
      {
        path: 'announcement',
        component: () => import('@/views/hr/announcement/index.vue'),
        name: 'HrAnnouncement',
        meta: {
          title: 'sys.menu.announcement',
          noCache: false,
          hidden: false,
          canTo: true,
          icon: 'ep:bell',
          activeMenu: '/hr/announcement'
        }
      },
      {
        path: 'announcement/list',
        component: () => import('@/views/hr/announcement/AnnouncementList.vue'),
        name: 'HrAnnouncementList',
        meta: {
          title: 'hr.announcement.listPageTitle',
          noCache: true,
          hidden: true,
          canTo: true
        }
      },
      {
        path: 'announcement/detail',
        component: () => import('@/views/hr/announcement/Detail.vue'),
        name: 'HrAnnouncementDetail',
        meta: {
          title: 'sys.menu.announcement',
          noCache: true,
          hidden: true
        }
      },
      {
        path: 'news',
        component: () => import('@/views/hr/news/index.vue'),
        name: 'HrNews',
        meta: {
          title: 'sys.menu.news',
          noCache: false,
          hidden: false,
          canTo: true,
          icon: 'ep:document',
          activeMenu: '/hr/news'
        }
      },
      {
        path: 'news/list',
        component: () => import('@/views/hr/news/NewsList.vue'),
        name: 'HrNewsList',
        meta: {
          title: 'hr.news.listPageTitle',
          noCache: true,
          hidden: true,
          canTo: true
        }
      },
      {
        path: 'news/detail',
        component: () => import('@/views/hr/news/Detail.vue'),
        name: 'HrNewsDetail',
        meta: {
          title: 'sys.menu.news',
          noCache: true,
          hidden: true
        }
      },
    ]
  },
  {
    path: '/codegen',
    component: Layout,
    name: 'CodegenEdit',
    meta: {
      hidden: true
    },
    children: [
      {
        path: 'edit',
        component: () => import('@/views/infra/codegen/EditTable.vue'),
        name: 'InfraCodegenEditTable',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          icon: 'ep:edit',
          title: 'sys.menu.editCodegen',
          activeMenu: 'infra/codegen/index'
        }
      }
    ]
  },
  {
    path: '/job',
    component: Layout,
    name: 'JobL',
    meta: {
      hidden: true
    },
    children: [
      {
        path: 'job-log',
        component: () => import('@/views/infra/job/logger/index.vue'),
        name: 'InfraJobLog',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          icon: 'ep:edit',
          title: 'sys.menu.jobLog',
          activeMenu: 'infra/job/index'
        }
      }
    ]
  },
  {
    path: '/login',
    component: () => import('@/views/Login/Login.vue'),
    name: 'Login',
    meta: {
      hidden: true,
      title: 'router.login',
      noTagsView: true
    }
  },
  {
    path: '/sso',
    component: () => import('@/views/Login/Login.vue'),
    name: 'SSOLogin',
    meta: {
      hidden: true,
      title: 'router.login',
      noTagsView: true
    }
  },
  {
    path: '/dataease-entry',
    component: () => import('@/views/dataease/Entry.vue'),
    name: 'DataEaseEntry',
    meta: {
      hidden: true,
      title: 'router.login',
      noTagsView: true
    }
  },
  {
    path: '/dataease-callback',
    component: () => import('@/views/dataease/Callback.vue'),
    name: 'DataEaseCallback',
    meta: {
      hidden: true,
      title: 'router.login',
      noTagsView: true
    }
  },
  // 兼容菜单 path 拼写错误 dataeese -> dataease，确保嵌入页能正确渲染
  {
    path: '/dataeese/:pathMatch(.*)*',
    name: 'DataEaseEmbedRedirect',
    redirect: (to) => {
      const sub = Array.isArray(to.params.pathMatch) ? to.params.pathMatch.join('/') : (to.params.pathMatch || '')
      return { path: '/dataease' + (sub ? '/' + sub : ''), query: to.query }
    },
    meta: { hidden: true, noTagsView: true }
  },
  {
    path: '/dataease',
    component: Layout,
    name: 'DataEase',
    redirect: '/dataease/portal',
    meta: { hidden: true },
    children: [
      {
        path: 'portal',
        component: () => import('@/views/dataease/Portal.vue'),
        name: 'DataEasePortal',
        meta: {
          hidden: true,
          canTo: true,
          noTagsView: false,
          title: '分析平台'
        }
      },
      {
        path: 'container',
        component: () => import('@/views/dataease/Container.vue'),
        name: 'DataEaseContainer',
        meta: {
          hidden: true,
          canTo: true,
          noTagsView: false,
          title: '分析平台'
        }
      },
      {
        path: 'embed',
        component: () => import('@/views/dataease/EmbedViewer.vue'),
        name: 'DataEaseEmbed',
        meta: {
          hidden: true,
          canTo: true,
          noTagsView: false,
          title: '数据展示'
        }
      },
      {
        path: 'admin/mapping',
        component: () => import('@/views/dataease/admin/MappingManage.vue'),
        name: 'DataEaseAdminMapping',
        meta: {
          hidden: true,
          canTo: true,
          noTagsView: false,
          title: '映射管理'
        }
      },
      {
        path: 'admin/sync',
        component: () => import('@/views/dataease/admin/SyncMonitor.vue'),
        name: 'DataEaseAdminSync',
        meta: {
          hidden: true,
          canTo: true,
          noTagsView: false,
          title: '同步监控'
        }
      },
      {
        path: 'admin/config',
        component: () => import('@/views/dataease/admin/AccessConfig.vue'),
        name: 'DataEaseAdminConfig',
        meta: {
          hidden: true,
          canTo: true,
          noTagsView: false,
          title: '访问配置'
        }
      },
      {
        path: 'admin/audit',
        component: () => import('@/views/dataease/admin/AuditLog.vue'),
        name: 'DataEaseAdminAudit',
        meta: {
          hidden: true,
          canTo: true,
          noTagsView: false,
          title: '审计日志'
        }
      }
    ]
  },
  {
    path: '/social-login',
    component: () => import('@/views/Login/SocialLogin.vue'),
    name: 'SocialLogin',
    meta: {
      hidden: true,
      title: 'router.socialLogin',
      noTagsView: true
    }
  },
  {
    path: '/cloud/share/:code',
    component: () => import('@/views/infra/cloud/share/access.vue'),
    name: 'CloudShareAccess',
    meta: {
      hidden: true,
      title: 'sys.menu.fileShare',
      noTagsView: true
    }
  },
  {
    path: '/agreement',
    component: () => import('@/views/agreement/index.vue'),
    name: 'Agreement',
    meta: {
      hidden: true,
      title: 'sys.menu.agreement',
      noTagsView: true
    }
  },
  {
    path: '/403',
    component: () => import('@/views/Error/403.vue'),
    name: 'NoAccess',
    meta: {
      hidden: true,
      title: '403',
      noTagsView: true
    }
  },
  {
    path: '/404',
    component: () => import('@/views/Error/404.vue'),
    name: 'NoFound',
    meta: {
      hidden: true,
      title: '404',
      noTagsView: true
    }
  },
  {
    path: '/500',
    component: () => import('@/views/Error/500.vue'),
    name: 'Error',
    meta: {
      hidden: true,
      title: '500',
      noTagsView: true
    }
  },
  {
    path: '/bpm',
    component: Layout,
    name: 'bpm',
    meta: {
      hidden: true
    },
    children: [
      {
        path: 'manager/init-attendance',
        component: () => import('@/views/bpm/initAttendance/index.vue'),
        name: 'BpmInitAttendance',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.initAttendance',
          activeMenu: '/bpm/manager/form'
        }
      },
      {
        path: 'manager/init-oa-admin',
        component: () => import('@/views/bpm/initOaAdmin/index.vue'),
        name: 'BpmInitOaAdmin',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.initOaAdmin',
          activeMenu: '/bpm/manager/form'
        }
      },
      {
        path: 'manager/init-hr',
        component: () => import('@/views/bpm/initHr/index.vue'),
        name: 'BpmInitHr',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.initHr',
          activeMenu: '/bpm/manager/form'
        }
      },
      {
        path: 'manager/init-crm-compliance',
        component: () => import('@/views/bpm/initCrmCompliance/index.vue'),
        name: 'BpmInitCrmCompliance',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.initCrmCompliance',
          activeMenu: '/bpm/manager/form'
        }
      },
      {
        path: 'manager/init-erp-operation',
        component: () => import('@/views/bpm/initErpOperation/index.vue'),
        name: 'BpmInitErpOperation',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.initErpOperation',
          activeMenu: '/bpm/manager/form'
        }
      },
      {
        path: 'manager/form/edit',
        component: () => import('@/views/bpm/form/editor/index.vue'),
        name: 'BpmFormEditor',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.formEditor',
          activeMenu: '/bpm/manager/form'
        }
      },
      {
        path: 'manager/definition',
        component: () => import('@/views/bpm/model/definition/index.vue'),
        name: 'BpmProcessDefinition',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.processDefinition',
          activeMenu: '/bpm/manager/model'
        }
      },
      {
        path: 'process-instance/detail',
        component: () => import('@/views/bpm/processInstance/detail/index.vue'),
        name: 'BpmProcessInstanceDetail',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.processDetail',
          activeMenu: '/bpm/task/my'
        },
        props: (route) => ({
          id: route.query.id,
          taskId: route.query.taskId,
          activityId: route.query.activityId
        })
      },
      {
        path: 'process-instance/list',
        component: () => import('@/views/bpm/processInstance/index.vue'),
        name: 'BpmProcessInstanceList',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.processInstanceList',
          activeMenu: '/bpm/task/my'
        }
      },
      {
        path: 'process-instance/report',
        component: () => import('@/views/bpm/processInstance/report/index.vue'),
        name: 'BpmProcessInstanceReport',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.processReport',
          activeMenu: '/bpm/manager/model'
        }
      },
      {
        path: 'report/detail',
        component: () => import('@/views/bpm/report/detail.vue'),
        name: 'BpmReportDetail',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.reportDetail',
          activeMenu: '/bpm/report'
        }
      },
      {
        path: 'oa/leave/create',
        component: () => import('@/views/bpm/oa/leave/create.vue'),
        name: 'OALeaveCreate',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.oaLeaveCreate',
          activeMenu: '/bpm/oa/leave'
        }
      },
      {
        path: 'oa/leave/detail',
        component: () => import('@/views/bpm/oa/leave/detail.vue'),
        name: 'OALeaveDetail',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.oaLeaveDetail',
          activeMenu: '/bpm/oa/leave'
        }
      },
      {
        path: 'manager/model/create',
        component: () => import('@/views/bpm/model/form/index.vue'),
        name: 'BpmModelCreate',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.modelCreate',
          activeMenu: '/bpm/manager/model'
        }
      },
      {
        path: 'manager/model/:type/:id',
        component: () => import('@/views/bpm/model/form/index.vue'),
        name: 'BpmModelUpdate',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.modelUpdate',
          activeMenu: '/bpm/manager/model'
        }
      }
    ]
  },
  {
    path: '/crm',
    component: Layout,
    name: 'CrmCenter',
    meta: { hidden: true },
    children: [
      {
        path: 'clue/detail/:id',
        name: 'CrmClueDetail',
        meta: {
          title: 'sys.menu.clueDetail',
          noCache: true,
          hidden: true,
          activeMenu: '/crm/clue'
        },
        component: () => import('@/views/crm/clue/detail/index.vue')
      },
      {
        path: 'customer/detail/:id',
        name: 'CrmCustomerDetail',
        meta: {
          title: 'sys.menu.customerDetail',
          noCache: true,
          hidden: true,
          activeMenu: '/crm/customer'
        },
        component: () => import('@/views/crm/customer/detail/index.vue')
      },
      {
        path: 'business/detail/:id',
        name: 'CrmBusinessDetail',
        meta: {
          title: 'sys.menu.businessDetail',
          noCache: true,
          hidden: true,
          activeMenu: '/crm/business'
        },
        component: () => import('@/views/crm/business/detail/index.vue')
      },
      {
        path: 'contract/detail/:id',
        name: 'CrmContractDetail',
        meta: {
          title: 'sys.menu.contractDetail',
          noCache: true,
          hidden: true,
          activeMenu: '/crm/contract'
        },
        component: () => import('@/views/crm/contract/detail/index.vue')
      },
      {
        path: 'receivable-plan/detail/:id',
        name: 'CrmReceivablePlanDetail',
        meta: {
          title: 'sys.menu.receivablePlanDetail',
          noCache: true,
          hidden: true,
          activeMenu: '/crm/receivable-plan'
        },
        component: () => import('@/views/crm/receivable/plan/detail/index.vue')
      },
      {
        path: 'receivable/detail/:id',
        name: 'CrmReceivableDetail',
        meta: {
          title: 'sys.menu.receivableDetail',
          noCache: true,
          hidden: true,
          activeMenu: '/crm/receivable'
        },
        component: () => import('@/views/crm/receivable/detail/index.vue')
      },
      {
        path: 'contact/detail/:id',
        name: 'CrmContactDetail',
        meta: {
          title: 'sys.menu.contactDetail',
          noCache: true,
          hidden: true,
          activeMenu: '/crm/contact'
        },
        component: () => import('@/views/crm/contact/detail/index.vue')
      },
      {
        path: 'product/detail/:id',
        name: 'CrmProductDetail',
        meta: {
          title: 'sys.menu.productDetail',
          noCache: true,
          hidden: true,
          activeMenu: '/crm/product'
        },
        component: () => import('@/views/crm/product/detail/index.vue')
      }
    ]
  },
  {
    path: '/ai',
    component: Layout,
    name: 'Ai',
    meta: {
      hidden: true
    },
    children: [
      {
        path: 'image/square',
        component: () => import('@/views/ai/image/square/index.vue'),
        name: 'AiImageSquare',
        meta: {
          title: 'sys.menu.imageSquare',
          icon: 'ep:home-filled',
          noCache: false
        }
      },
      {
        path: 'knowledge/document',
        component: () => import('@/views/ai/knowledge/document/index.vue'),
        name: 'AiKnowledgeDocument',
        meta: {
          title: 'sys.menu.knowledgeDocument',
          icon: 'ep:document',
          noCache: false,
          activeMenu: '/ai/knowledge'
        }
      },
      {
        path: 'knowledge/document/create',
        component: () => import('@/views/ai/knowledge/document/form/index.vue'),
        name: 'AiKnowledgeDocumentCreate',
        meta: {
          title: 'sys.menu.documentCreate',
          icon: 'ep:plus',
          noCache: true,
          hidden: true,
          activeMenu: '/ai/knowledge'
        }
      },
      {
        path: 'knowledge/document/update',
        component: () => import('@/views/ai/knowledge/document/form/index.vue'),
        name: 'AiKnowledgeDocumentUpdate',
        meta: {
          title: 'sys.menu.documentUpdate',
          icon: 'ep:edit',
          noCache: true,
          hidden: true,
          activeMenu: '/ai/knowledge'
        }
      },
      {
        path: 'knowledge/retrieval',
        component: () => import('@/views/ai/knowledge/knowledge/retrieval/index.vue'),
        name: 'AiKnowledgeRetrieval',
        meta: {
          title: 'sys.menu.retrievalTest',
          icon: 'ep:search',
          noCache: true,
          hidden: true,
          activeMenu: '/ai/knowledge'
        }
      },
      {
        path: 'knowledge/segment',
        component: () => import('@/views/ai/knowledge/segment/index.vue'),
        name: 'AiKnowledgeSegment',
        meta: {
          title: 'sys.menu.knowledgeSegment',
          icon: 'ep:tickets',
          noCache: true,
          hidden: true,
          activeMenu: '/ai/knowledge'
        }
      },
      {
        path: 'console/workflow/create',
        component: () => import('@/views/ai/workflow/form/index.vue'),
        name: 'AiWorkflowCreate',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.workflowDesign',
          activeMenu: '/ai/console/workflow'
        }
      },
      {
        path: 'console/workflow/:type/:id',
        component: () => import('@/views/ai/workflow/form/index.vue'),
        name: 'AiWorkflowUpdate',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: 'sys.menu.workflowDesign',
          activeMenu: '/ai/console/workflow'
        }
      }
    ]
  },
  // ========== DataBI 模块：非菜单页面（设计器 / 预览 / 查看器） ==========
  // --- Layout 包裹的隐藏页面（仪表盘查看 / 填报子页面） ---
  {
    path: '/databi',
    component: Layout,
    name: 'DatabiRemaining',
    meta: { hidden: true },
    children: [
      {
        path: 'viewer/dashboard/view',
        component: () => import('@/views/databi/viewer/dashboard/view.vue'),
        name: 'DatabiViewerDashboardView',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: '查看仪表盘',
          activeMenu: '/databi/my-report'
        }
      },
      {
        path: 'entry/task',
        component: () => import('@/views/databi/entry/task/index.vue'),
        name: 'DatabiEntryTask',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: '填报任务',
          activeMenu: '/databi/develop/entry'
        }
      },
      {
        path: 'entry/record',
        component: () => import('@/views/databi/entry/record/index.vue'),
        name: 'DatabiEntryRecord',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          title: '填报记录',
          activeMenu: '/databi/develop/entry'
        }
      }
    ]
  },
  // --- 独立全屏页面（无 Layout 包裹，自带导航栏/全屏画布） ---
  {
    path: '/databi/dashboard/design',
    component: () => import('@/views/databi/dashboard/design/index.vue'),
    name: 'DatabiDashboardDesign',
    meta: {
      noCache: true,
      hidden: true,
      canTo: true,
      noTagsView: true,
      fullPage: true,
      title: '仪表盘设计'
    }
  },
  {
    path: '/databi/dashboard/preview',
    component: () => import('@/views/databi/dashboard/preview/index.vue'),
    name: 'DatabiDashboardPreview',
    meta: {
      noCache: true,
      hidden: true,
      canTo: true,
      noTagsView: true,
      title: '仪表盘预览'
    }
  },
  {
    path: '/databi/screen/design',
    component: () => import('@/views/databi/screen/design/index.vue'),
    name: 'DatabiScreenDesign',
    meta: {
      noCache: true,
      hidden: true,
      canTo: true,
      noTagsView: true,
      fullPage: true,
      title: '大屏设计'
    }
  },
  {
    path: '/databi/screen/preview',
    component: () => import('@/views/databi/screen/preview/index.vue'),
    name: 'DatabiScreenPreview',
    meta: {
      noCache: true,
      hidden: true,
      canTo: true,
      noTagsView: true,
      title: '大屏预览'
    }
  },
  {
    path: '/databi/viewer/screen/view',
    component: () => import('@/views/databi/viewer/screen/view.vue'),
    name: 'DatabiViewerScreenView',
    meta: {
      noCache: true,
      hidden: true,
      canTo: true,
      noTagsView: true,
      title: '查看大屏'
    }
  },
  // --- 公开分享页面（免登录） ---
  {
    path: '/databi/share/:token',
    component: () => import('@/views/databi/share/index.vue'),
    name: 'DatabiSharePublic',
    meta: {
      hidden: true,
      title: '数据分享',
      noTagsView: true
    }
  },
  // ========== LuckReport 报表模块：设计器 / 预览 ==========
  {
    path: '/databi/lreport/designer',
    component: () => import('@/views/databi/lreport/designer/index.vue'),
    name: 'LuckReportDesigner',
    meta: {
      noCache: true,
      hidden: true,
      canTo: true,
      noTagsView: true,
      fullPage: true,
      title: '报表设计'
    }
  },
  {
    path: '/databi/lreport/preview',
    component: () => import('@/views/databi/lreport/preview/index.vue'),
    name: 'LuckReportPreview',
    meta: {
      noCache: true,
      hidden: true,
      canTo: true,
      noTagsView: true,
      fullPage: true,
      title: '报表预览'
    }
  },
  {
    path: '/share/lreport/:token',
    component: () => import('@/views/databi/lreport/share/index.vue'),
    name: 'LuckReportShare',
    meta: {
      noCache: true,
      hidden: true,
      canTo: true,
      noTagsView: true,
      noLayout: true,
      title: '报表分享'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    component: () => import('@/views/Error/404.vue'),
    name: '',
    meta: {
      title: '404',
      hidden: true,
      breadcrumb: false
    }
  }
]

export default remainingRouter
