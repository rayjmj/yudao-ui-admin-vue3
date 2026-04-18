import {resolve} from 'path'
import type {ConfigEnv, UserConfig} from 'vite'
import {loadEnv} from 'vite'
import {createVitePlugins} from './build/vite'
import {exclude, include} from "./build/vite/optimize"
// 当前执行node命令时文件夹的地址(工作目录)
const root = process.cwd()

// 路径查找
function pathResolve(dir: string) {
    return resolve(root, '.', dir)
}

// https://vitejs.dev/config/
export default ({command, mode}: ConfigEnv): UserConfig => {
    let env = {} as any
    const isBuild = command === 'build'
    if (!isBuild) {
        env = loadEnv((process.argv[3] === '--mode' ? process.argv[4] : process.argv[3]), root)
    } else {
        env = loadEnv(mode, root)
    }
    return {
        base: env.VITE_BASE_PATH,
        root: root,
        // 服务端渲染
        server: {
            port: env.VITE_PORT, // 端口号
            host: "0.0.0.0",
            open: env.VITE_OPEN === 'true',
            // DataEase 同源代理：iframe 与父页同源，绕过 40001
            // 嵌入式版用 9080，社区版用 8100。须与 embed token 返回的 embedUrl 的 host:port 一致
            // de2api：API 请求，一般保持 9080
            proxy: {
                '/dataease-proxy': {
                    target: env.VITE_DATAEASE_PROXY_TARGET || 'http://localhost:9080',
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/dataease-proxy/, ''),
                },
                // iframe 同源时，DataEase 页面引用 /js、/assets、/css、/fonts 等相对路径，需转发到 DataEase
                '/js': {
                    target: env.VITE_DATAEASE_PROXY_TARGET || 'http://localhost:9080',
                    changeOrigin: true,
                },
                '/assets/chunk': {
                    target: env.VITE_DATAEASE_PROXY_TARGET || 'http://localhost:9080',
                    changeOrigin: true,
                },
                '/css': {
                    target: env.VITE_DATAEASE_PROXY_TARGET || 'http://localhost:9080',
                    changeOrigin: true,
                },
                '/fonts': {
                    target: env.VITE_DATAEASE_PROXY_TARGET || 'http://localhost:9080',
                    changeOrigin: true,
                },
                '/tinymce-dataease-private': {
                    target: env.VITE_DATAEASE_PROXY_TARGET || 'http://localhost:9080',
                    changeOrigin: true,
                },
                // fontId=null 时 DataEase 会请求此路径，返回合法字体避免 OTS 解析错误（须在 /de2api 之前）
                '/de2api/typeface/download/null': {
                    bypass: () => '/empty-font.woff2',
                },
                '/de2api': {
                    target: env.VITE_DATAEASE_DE2API_TARGET || 'http://localhost:9080',
                    changeOrigin: true,
                },
                // luck-report：servletPrefix=report，控制器在 /report/**，直接代理到 yudao-server
                '/report': {
                    target: env.VITE_BASE_URL || 'http://localhost:48080',
                    changeOrigin: true,
                },
                // luck-report UMD 包内 PDF/Word/Excel 导出 URL 硬编码为 /api/ 前缀
                // 只代理 luck-report 实际使用的子路径，避免影响其他业务
                '/api/pdf': { target: env.VITE_BASE_URL || 'http://localhost:48080', changeOrigin: true, rewrite: (path: string) => path.replace(/^\/api/, '/report') },
                '/api/word': { target: env.VITE_BASE_URL || 'http://localhost:48080', changeOrigin: true, rewrite: (path: string) => path.replace(/^\/api/, '/report') },
                '/api/excel': { target: env.VITE_BASE_URL || 'http://localhost:48080', changeOrigin: true, rewrite: (path: string) => path.replace(/^\/api/, '/report') },
                '/api/html': { target: env.VITE_BASE_URL || 'http://localhost:48080', changeOrigin: true, rewrite: (path: string) => path.replace(/^\/api/, '/report') },
                '/api/chart': { target: env.VITE_BASE_URL || 'http://localhost:48080', changeOrigin: true, rewrite: (path: string) => path.replace(/^\/api/, '/report') },
                '/api/image': { target: env.VITE_BASE_URL || 'http://localhost:48080', changeOrigin: true, rewrite: (path: string) => path.replace(/^\/api/, '/report') },
                '/api/res': { target: env.VITE_BASE_URL || 'http://localhost:48080', changeOrigin: true, rewrite: (path: string) => path.replace(/^\/api/, '/report') },
            },
        },
        // 项目使用的vite插件。 单独提取到build/vite/plugin中管理
        plugins: createVitePlugins(),
        css: {
            preprocessorOptions: {
                scss: {
                    additionalData: '@use "@/styles/variables.scss" as *;',
                    javascriptEnabled: true,
                    silenceDeprecations: ["legacy-js-api"], // 参考自 https://stackoverflow.com/questions/78997907/the-legacy-js-api-is-deprecated-and-will-be-removed-in-dart-sass-2-0-0
                }
            }
        },
        resolve: {
            extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.scss', '.css'],
            alias: [
                {
                    find: 'vue-i18n',
                    replacement: 'vue-i18n/dist/vue-i18n.cjs.js'
                },
                {
                    find: /\@\//,
                    replacement: `${pathResolve('src')}/`
                }
            ]
        },
        build: {
            minify: 'terser',
            outDir: env.VITE_OUT_DIR || 'dist',
            sourcemap: env.VITE_SOURCEMAP === 'true' ? 'inline' : false,
            // brotliSize: false,
            terserOptions: {
                compress: {
                    drop_debugger: env.VITE_DROP_DEBUGGER === 'true',
                    drop_console: env.VITE_DROP_CONSOLE === 'true'
                }
            },
            rollupOptions: {
                output: {
                    manualChunks: {
                      echarts: ['echarts'],
                      'form-create': ['@form-create/element-ui'],
                      'form-designer': ['@form-create/designer'],
                    }
                },
            },
        },
        optimizeDeps: {include, exclude}
    }
}
