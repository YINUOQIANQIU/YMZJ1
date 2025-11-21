const { spawn } = require('child_process');
const path = require('path');

// 启动Express服务器
const server = spawn('node', ['云梦智间服务器.js'], {
  stdio: 'inherit',
  shell: true
});

console.log('🚀 启动云梦智间服务器...');

server.on('error', (error) => {
  console.error('❌ 服务器启动失败:', error);
});

server.on('exit', (code) => {
  console.log(`📊 服务器退出，代码: ${code}`);
});

// 5秒后启动Electron
setTimeout(() => {
  console.log('🎯 启动Electron应用...');
  const electron = spawn('electron', ['.'], {
    stdio: 'inherit',
    shell: true
  });

  electron.on('error', (error) => {
    console.error('❌ Electron启动失败:', error);
  });

  electron.on('exit', () => {
    console.log('🔚 Electron应用已关闭，停止服务器...');
    server.kill();
  });
}, 5000);