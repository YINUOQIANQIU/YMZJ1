const { app, BrowserWindow, Menu, dialog, shell } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');

// 保持对window对象的全局引用，避免被垃圾回收
let mainWindow;

function createWindow() {
  // 创建浏览器窗口
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      webSecurity: false // 允许加载本地资源
    },
    icon: path.join(__dirname, 'icons/app.png'), // 更新图标路径
    show: false, // 先隐藏，等加载完成再显示
    titleBarStyle: 'default',
    backgroundColor: '#f5f5f5'
  });

  // 加载应用
  const startUrl = isDev 
    ? 'http://localhost:3000' 
    : `file://${path.join(__dirname, '../云梦智间首页.html')}`;
  
  console.log(`🌐 加载URL: ${startUrl}`);
  mainWindow.loadURL(startUrl);

  // 窗口准备好后显示
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    console.log('✅ 应用窗口已显示');
    
    // 开发模式下打开开发者工具
    if (isDev) {
      mainWindow.webContents.openDevTools();
      console.log('🔧 开发者工具已打开');
    }
  });

  // 当窗口被关闭时发出
  mainWindow.on('closed', () => {
    console.log('🔚 应用窗口已关闭');
    mainWindow = null;
  });

  // 处理窗口导航
  mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
    console.log(`🧭 导航到: ${navigationUrl}`);
    // 允许导航到本地文件或原始服务器
    const parsedUrl = new URL(navigationUrl);
    if (!isDev && parsedUrl.protocol !== 'file:') {
      event.preventDefault();
      console.log('🚫 已阻止外部导航');
    }
  });

  // 处理页面标题变化
  mainWindow.on('page-title-updated', (event, title) => {
    console.log(`📝 页面标题更新: ${title}`);
  });

  // 处理窗口聚焦事件
  mainWindow.on('focus', () => {
    console.log('🎯 窗口获得焦点');
  });

  mainWindow.on('blur', () => {
    console.log('⚫ 窗口失去焦点');
  });
}

// 当Electron完成初始化并准备创建浏览器窗口时调用此方法
app.whenReady().then(() => {
  console.log('🚀 Electron应用准备就绪');
  createWindow();
  createMenu();
});

// 当所有窗口都关闭时退出应用
app.on('window-all-closed', () => {
  console.log('🔚 所有窗口已关闭');
  // 在macOS上，应用和菜单栏通常保持活动状态，直到用户明确退出
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  console.log('🔘 应用被激活');
  // 在macOS上，当单击dock图标且没有其他窗口打开时，重新创建窗口
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// 安全设置 - 处理新窗口创建
app.on('web-contents-created', (event, contents) => {
  contents.on('new-window', (event, navigationUrl) => {
    // 在新窗口中打开外部链接
    event.preventDefault();
    console.log(`🌍 打开外部链接: ${navigationUrl}`);
    
    const parsedUrl = new URL(navigationUrl);
    if (parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:') {
      shell.openExternal(navigationUrl);
    }
  });

  // 阻止不受信任的导航
  contents.on('will-navigate', (event, navigationUrl) => {
    const parsedUrl = new URL(navigationUrl);
    
    // 允许本地文件导航和开发服务器
    if (parsedUrl.protocol === 'file:' || parsedUrl.hostname === 'localhost') {
      return;
    }
    
    // 阻止其他所有导航
    event.preventDefault();
    console.log(`🚫 已阻止不受信任的导航: ${navigationUrl}`);
  });
});

// 创建应用菜单
function createMenu() {
  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '重新加载',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            if (mainWindow) {
              mainWindow.reload();
            }
          }
        },
        {
          label: '退出',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectall', label: '全选' }
      ]
    },
    {
      label: '视图',
      submenu: [
        { role: 'reload', label: '重新加载' },
        { role: 'forceReload', label: '强制重新加载' },
        { role: 'toggleDevTools', label: '开发者工具' },
        { type: 'separator' },
        { role: 'resetZoom', label: '实际大小' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '切换全屏' }
      ]
    },
    {
      label: '窗口',
      submenu: [
        { role: 'minimize', label: '最小化' },
        { role: 'close', label: '关闭' },
        { type: 'separator' },
        {
          label: '始终置顶',
          type: 'checkbox',
          checked: false,
          click: (menuItem) => {
            if (mainWindow) {
              mainWindow.setAlwaysOnTop(menuItem.checked);
            }
          }
        }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '关于云梦智间',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '关于云梦智间',
              message: '云梦智间英语学习系统',
              detail: `版本: 1.0.0\n\n一个功能丰富的英语学习平台，包含：\n• 词汇学习\n• 听力训练\n• 写作练习\n• 真题考试\n• AI智能对话\n• 学习分析\n\n作者: 云梦智间团队\n技术支持: 本地运行`
            });
          }
        },
        {
          label: '检查更新',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '检查更新',
              message: '检查更新',
              detail: '当前已是最新版本 (1.0.0)'
            });
          }
        },
        { type: 'separator' },
        {
          label: '开发者工具',
          accelerator: 'F12',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.toggleDevTools();
            }
          }
        }
      ]
    }
  ];

  // macOS特有的菜单调整
  if (process.platform === 'darwin') {
    template.unshift({
      label: '云梦智间',
      submenu: [
        {
          label: '关于云梦智间',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '关于云梦智间',
              message: '云梦智间英语学习系统',
              detail: '版本 1.0.0\n一个功能丰富的英语学习平台'
            });
          }
        },
        { type: 'separator' },
        { role: 'services', label: '服务' },
        { type: 'separator' },
        { role: 'hide', label: '隐藏云梦智间' },
        { role: 'hideothers', label: '隐藏其他' },
        { role: 'unhide', label: '显示全部' },
        { type: 'separator' },
        { role: 'quit', label: '退出云梦智间' }
      ]
    });
  }

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
  console.log('📋 应用菜单已创建');
}

// 应用准备退出
app.on('before-quit', () => {
  console.log('⏹️ 应用准备退出');
});

// 应用退出
app.on('will-quit', () => {
  console.log('👋 应用即将退出');
});

// 处理协议（可选，用于深度链接）
app.setAsDefaultProtocolClient('yunmengzhijian');

// 阻止默认行为（如拖拽文件到窗口）
app.on('web-contents-created', (event, contents) => {
  contents.on('will-attach-webview', (event, webPreferences, params) => {
    // 阻止附加webview
    event.preventDefault();
  });
});

console.log('🔧 Electron主进程已启动');