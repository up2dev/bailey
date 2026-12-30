import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

import version from './version.json' with { type: 'json' }
const appVersion = JSON.stringify(version)

const getPwa = (env) => ({
  registerType: 'prompt',
  injectRegister: false,
  manifest: {
    name: env.PWA_MANIFEST_NAME,
    short_name: env.PWA_MANIFEST_SHORT_NAME,
    description: env.PWA_MANIFEST_DESCRIPTION,
    theme_color: env.PWA_MANIFEST_THEME_COLOR,
    icons: [192, 512].map((size) => ({
      src: `icon-${size}.png`,
      sizes: `${size}x${size}`,
      type: 'image/png',
      purpose: 'any maskable',
    })),
  },

  workbox: {
    importScripts: ['push.js'],
    globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
    cleanupOutdatedCaches: true,
    clientsClaim: true,
    navigateFallback: '/index.html',
    maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
    runtimeCaching: [
      {
        urlPattern: new RegExp("^(http|https)://(?!api)", "i"),
        handler: 'NetworkFirst',
        options: {
          cacheName: 'stronghold',
          expiration: {
            maxAgeSeconds: 60,
          }
        }
      },
      {
        urlPattern: new RegExp("^(http|https)://api", "i"),
        handler: 'NetworkFirst',
        options: {
          cacheName: 'stronghold',
          expiration: {
            maxAgeSeconds: 0,
          }
        }
      }
    ]
  },
})

// https://vitejs.dev/config/
export default defineConfig(async ({ mode }) => {
  // Dynamically import viteStaticCopy
  const { viteStaticCopy } = await import('vite-plugin-static-copy');

  return {
    plugins: [
      vue({
        include: [/\.vue$/, /\.md$/],
        script: {
          defineModel: true,
        }
      }),
      VitePWA(getPwa(loadEnv(mode, import.meta.dirname, 'PWA_'))),
      VueI18nPlugin({
        include: [path.resolve(import.meta.dirname, './src/i18n/locales/**')],
        strictMessage: false,
      }),
      createSvgIconsPlugin({
        // Specify the icon folder to be cached
        iconDirs: [path.resolve(process.cwd(), 'src/assets/img/sprites')],

        // Specify symbolId format
        // symbolId: 'icon-[dir]-[name]',
        symbolId: '[name]',

        /**
         * custom insert position
         * @default: body-last
         */
        inject: 'body-last' | 'body-first',
      }),

      viteStaticCopy({
        targets: [
          {
            src: 'version.json',
            dest: '',
          },
          // Service worker et icônes : à la racine, sous un nom fixe
          {
            src: 'src/sw.js',
            dest: '',
            rename: { stripBase: true, name: 'push.js' },
          },
          {
            src: 'src/assets/img/static/icon-*.png',
            dest: '',
            rename: { stripBase: true },
          }
        ]
      })
    ],
    resolve: {
      // Une seule instance de Vue, y compris pour les packages locaux (packages/*)
      dedupe: ['vue'],
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      }
    },
    css: {
      devSourcemap: true,
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
        },
      },
    },
    define: {
      'APP_VERSION': appVersion,
    },
  };
});
