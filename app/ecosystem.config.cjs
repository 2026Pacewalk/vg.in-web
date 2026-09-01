/**
 * PM2 process definition for videogiri.in.
 *
 * Port 3011, not 3000 — the host already runs another node app there.
 *
 *   pm2 start ecosystem.config.cjs
 *   pm2 save && pm2 startup      # survive a reboot
 *
 * Next binds to 127.0.0.1 only — nginx is the public face, so the Node
 * process should not be reachable from the internet directly.
 */
module.exports = {
  apps: [
    {
      name: 'videogiri',
      cwd: '/var/www/videogiri/app',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3011 -H 127.0.0.1',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      max_restarts: 10,
      // A Next server that has wedged is better restarted than left serving
      // errors; 512M is generous for this app and catches a real leak.
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 3011,
      },
      out_file: '/var/log/videogiri/out.log',
      error_file: '/var/log/videogiri/error.log',
      merge_logs: true,
      time: true,
    },
  ],
};
