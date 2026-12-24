// One API process per CPU core. Set WEB_INSTANCES to use a fixed number.
module.exports = {
  apps: [
    {
      name: 'nioface-api',
      script: 'dist/server.js',
      exec_mode: 'cluster',
      instances: process.env.WEB_INSTANCES || 'max',
      max_memory_restart: '500M',
      kill_timeout: 11_000,
    },
  ],
}
