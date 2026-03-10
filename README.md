# Agent任務中心

一個現代化的Agent任務管理界面，支持手機和桌面訪問。

## 功能特點

- 📱 **響應式設計** - 完美適配手機和桌面
- 🎬 **影片展示** - 點擊Agent頭像查看專屬影片
- 📋 **任務管理** - 完整的任務和子任務管理系統
- 🎨 **美觀界面** - 現代化的UI設計
- ⚡ **快速加載** - 優化的性能表現

## 技術棧

- **前端**: Next.js 15 + React + TypeScript
- **樣式**: Tailwind CSS
- **部署**: Vercel/Netlify
- **圖標**: Lucide React

## 本地開發

```bash
# 安裝依賴
npm install

# 開發模式
npm run dev

# 構建生產版本
npm run build

# 運行生產版本
npm start
```

## 部署

### Vercel（推薦）
1. 推送代碼到GitHub
2. 在Vercel導入倉庫
3. 自動部署完成

### Netlify
1. 連接GitHub倉庫
2. 構建設置：
   - Build command: `npm run build`
   - Publish directory: `.next`

### 自建服務器
```bash
# 使用PM2永久運行
pm2 start "npm start" --name "agent-missions"
```

## 環境變量

創建 `.env.local` 文件：
```env
# API配置
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

## 項目結構

```
/app
  /agent-missions      # 主頁面
  /api                 # API端點
  /components          # 可重用組件
  /lib                 # 工具函數
/public
  /avatars            # Agent頭像
  /videos             # Agent影片
```

## 許可證

MIT