import { defineConfig, loadEnv } from 'vite'

// Dev server proxy to avoid CORS while developing locally.
// By default it proxies /api/* -> https://api.otp.dev/v1/* but you can override
// the upstream target with the VITE_PROXY_TARGET env var.
// Example: http://localhost:5173/api/verifications/GetOTP -> https://api.otp.dev/v1/verifications/GetOTP
export default ({ mode }) => {
  // load env file to access VITE_PROXY_TARGET at config time
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.VITE_PROXY_TARGET || 'https://api.otp.dev/v1'

  return defineConfig({
    server: {
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        }
      }
    }
  })
}
