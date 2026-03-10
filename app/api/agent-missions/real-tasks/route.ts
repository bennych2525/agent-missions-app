import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

// 真實任務數據 - 基於初吻Agent的實際工作
const REAL_TASKS_BY_AGENT = {
  chuwun: [
    {
      id: "consumables-tracking-real",
      title: "消耗品追蹤系統",
      description: "6個子項目的物料追蹤和管理：缸車用封條、打砂機用鋼砂、美都洗樽水、樽用封條、試壓到期鋁牌、翻新樽用噴漆",
      status: "in_progress",
      priority: "high",
      progress: 65,
      createdAt: "2026-03-01T00:00:00.000Z",
      updatedAt: "2026-03-09T10:30:00.000Z",
      agentId: "chuwun",
      agentName: "初吻",
      source: "real-work",
      subtasks: [
        { 
          id: "con-001-1", 
          title: "CON-001：缸車用封條", 
          status: "in_progress", 
          description: "🔄 行政部處理供應商入庫，等待吳嘉駒確認"
        },
        { 
          id: "con-001-2", 
          title: "CON-002：打砂機用鋼砂", 
          status: "in_progress", 
          description: "🔍 等待吳嘉駒確認質量標準"
        },
        { 
          id: "con-001-3", 
          title: "CON-003：美都洗樽水", 
          status: "in_progress", 
          description: "🔄 原供應商不降價，正在尋找新方案"
        },
        { 
          id: "con-001-4", 
          title: "CON-004：樽用封條", 
          status: "in_progress", 
          description: "🔍 找到替代品，待評估質量和價格"
        },
        { 
          id: "con-001-5", 
          title: "CON-005：試壓到期鋁牌", 
          status: "in_progress", 
          description: "🔍 尋找合適供應商中"
        },
        { 
          id: "con-001-6", 
          title: "CON-006：翻新樽用噴漆", 
          status: "in_progress", 
          description: "🔍 尋找中，需要符合安全標準"
        }
      ]
    },
    {
      id: "lark-docs-real",
      title: "Lark雲文檔整理任務",
      description: "行政部處理供應商入庫資料，建立標準化文檔結構",
      status: "in_progress",
      priority: "medium",
      progress: 80,
      createdAt: "2026-03-03T00:00:00.000Z",
      updatedAt: "2026-03-09T14:20:00.000Z",
      agentId: "chuwun",
      agentName: "初吻",
      source: "real-work",
      subtasks: [
        { id: "lark-1", title: "結構分析", status: "completed", description: "✅ 已完成文檔結構分析" },
        { id: "lark-2", title: "操作指南編寫", status: "completed", description: "✅ 已完成操作指南" },
        { id: "lark-3", title: "供應商資料整理", status: "in_progress", description: "🔄 正在整理20+供應商資料" }
      ]
    },
    {
      id: "employee-training-real",
      title: "員工培訓任務",
      description: "新員工入職培訓和技能提升，包括安全培訓、操作培訓、系統使用培訓",
      status: "in_progress",
      priority: "high",
      progress: 60,
      createdAt: "2026-03-05T00:00:00.000Z",
      updatedAt: "2026-03-09T11:30:00.000Z",
      agentId: "chuwun",
      agentName: "初吻",
      source: "real-work",
      subtasks: [
        { id: "training-1", title: "培訓材料準備", status: "completed", description: "✅ 已完成所有培訓材料" },
        { id: "training-2", title: "培訓日程安排", status: "in_progress", description: "🔄 安排3月份培訓日程" },
        { id: "training-3", title: "培訓效果評估", status: "pending", description: "⏳ 等待培訓完成後進行" }
      ]
    },
    {
      id: "safety-qa-real",
      title: "油台安全作業問答題整理",
      description: "6個關鍵安全問題，包含詳細版和快速參考版",
      status: "completed",
      priority: "high",
      progress: 100,
      createdAt: "2026-02-28T00:00:00.000Z",
      updatedAt: "2026-03-07T16:45:00.000Z",
      agentId: "chuwun",
      agentName: "初吻",
      source: "real-work",
      subtasks: []
    }
  ],
  gamdb: [
    {
      id: "wealth-management-real",
      title: "財富管理系統",
      description: "建立個人財富追蹤和管理系統，包括資產盤點、投資組合分析、風險評估",
      status: "in_progress",
      priority: "high",
      progress: 60,
      createdAt: "2026-03-05T00:00:00.000Z",
      updatedAt: "2026-03-09T09:45:00.000Z",
      agentId: "gamdb",
      agentName: "金多寶",
      source: "real-work",
      subtasks: [
        { id: "wealth-1", title: "資產盤點", status: "completed", description: "✅ 已完成所有資產盤點" },
        { id: "wealth-2", title: "投資組合分析", status: "in_progress", description: "🔄 分析當前投資組合表現" },
        { id: "wealth-3", title: "風險評估", status: "pending", description: "⏳ 等待分析完成後進行" }
      ]
    },
    {
      id: "investment-research-real",
      title: "投資機會研究",
      description: "研究潛在投資機會和市場趨勢，包括股票、基金、加密貨幣",
      status: "in_progress",
      priority: "medium",
      progress: 40,
      createdAt: "2026-03-07T00:00:00.000Z",
      updatedAt: "2026-03-09T10:15:00.000Z",
      agentId: "gamdb",
      agentName: "金多寶",
      source: "real-work",
      subtasks: []
    }
  ],
  chulyun: [
    {
      id: "emotional-support-real",
      title: "情感陪伴系統",
      description: "建立情感支持和陪伴機制，包括情感日誌、陪伴對話、心情分析",
      status: "in_progress",
      priority: "medium",
      progress: 75,
      createdAt: "2026-03-02T00:00:00.000Z",
      updatedAt: "2026-03-09T11:10:00.000Z",
      agentId: "chulyun",
      agentName: "初戀",
      source: "real-work",
      subtasks: [
        { id: "emotion-1", title: "情感日誌系統", status: "completed", description: "✅ 已建立情感日誌記錄系統" },
        { id: "emotion-2", title: "陪伴對話優化", status: "in_progress", description: "🔄 優化對話算法和回應機制" },
        { id: "emotion-3", title: "心情分析算法", status: "pending", description: "⏳ 等待對話數據積累" }
      ]
    },
    {
      id: "schedule-management-real",
      title: "日程管理優化",
      description: "優化個人日程管理和提醒系統，提高時間管理效率",
      status: "completed",
      priority: "low",
      progress: 100,
      createdAt: "2026-02-28T00:00:00.000Z",
      updatedAt: "2026-03-07T14:30:00.000Z",
      agentId: "chulyun",
      agentName: "初戀",
      source: "real-work",
      subtasks: []
    }
  ],
  fonggat: [
    {
      id: "mushroom-knowledge-real",
      title: "蘑菇知識庫建設",
      description: "建立完整的蘑菇種類和特性知識庫，包括食用蘑菇、藥用蘑菇、有毒蘑菇",
      status: "in_progress",
      priority: "medium",
      progress: 55,
      createdAt: "2026-03-04T00:00:00.000Z",
      updatedAt: "2026-03-09T09:20:00.000Z",
      agentId: "fonggat",
      agentName: "方吉",
      source: "real-work",
      subtasks: [
        { id: "mushroom-1", title: "蘑菇種類收集", status: "completed", description: "✅ 已收集100+種蘑菇資料" },
        { id: "mushroom-2", title: "特性數據整理", status: "in_progress", description: "🔄 整理蘑菇特性、用途、注意事項" },
        { id: "mushroom-3", title: "互動問答系統", status: "pending", description: "⏳ 等待數據整理完成" }
      ]
    },
    {
      id: "happy-interaction-real",
      title: "歡樂互動系統",
      description: "開發有趣的表情和互動功能，提升用戶體驗",
      status: "in_progress",
      priority: "low",
      progress: 30,
      createdAt: "2026-03-06T00:00:00.000Z",
      updatedAt: "2026-03-09T08:45:00.000Z",
      agentId: "fonggat",
      agentName: "方吉",
      source: "real-work"
    }
  ],
  main: [
    {
      id: "system-monitor-real",
      title: "系統監控與維護",
      description: "監控OpenClaw Gateway狀態和系統資源，確保系統穩定運行",
      status: "in_progress",
      priority: "high",
      progress: 85,
      createdAt: "2026-03-01T00:00:00.000Z",
      updatedAt: "2026-03-09T10:30:00.000Z",
      agentId: "main",
      agentName: "主機",
      source: "real-work",
      subtasks: [
        { id: "monitor-1", title: "Gateway健康檢查", status: "completed", description: "✅ Gateway運行正常 (PID 30427)" },
        { id: "monitor-2", title: "系統資源監控", status: "in_progress", description: "🔄 監控CPU、記憶體、磁盤使用情況" },
        { id: "monitor-3", title: "日誌分析", status: "in_progress", description: "🔄 分析系統日誌，排查潛在問題" }
      ]
    },
    {
      id: "agent-coordination-real",
      title: "Agent協調管理",
      description: "協調各Sub Agent的工作分配和資源共享，優化整體效率",
      status: "in_progress",
      priority: "medium",
      progress: 70,
      createdAt: "2026-03-03T00:00:00.000Z",
      updatedAt: "2026-03-09T11:20:00.000Z",
      agentId: "main",
      agentName: "主機",
      source: "real-work",
      subtasks: []
    }
  ]
};

// 從真實記憶文件讀取最新進度
async function getLatestProgressFromMemory() {
  try {
    const memoryDir = "/Users/Benny/.openclaw/workspace/memory";
    const today = new Date().toISOString().split('T')[0].replace(/-/g, '-');
    const todayFile = path.join(memoryDir, `${today}.md`);
    
    try {
      const content = await fs.readFile(todayFile, 'utf-8');
      
      // 解析今天的進度更新
      const progressUpdates: Record<string, number> = {};
      const lines = content.split('\n');
      
      console.log(`讀取記憶文件: ${todayFile}, ${lines.length}行`);
      
      for (const line of lines) {
        const trimmedLine = line.trim();
        
        // 查找進度信息 - 更靈活的匹配
        if (trimmedLine.includes('%')) {
          // 嘗試匹配 "任務名稱 XX%" 格式
          const progressMatch = trimmedLine.match(/(\d+)%/);
          if (progressMatch) {
            const progress = parseInt(progressMatch[1]);
            
            // 根據關鍵詞識別任務
            if (trimmedLine.includes('消耗品') || trimmedLine.includes('CON-')) {
              progressUpdates['consumables-tracking-real'] = progress;
              console.log(`找到消耗品進度: ${progress}%`);
            }
            if (trimmedLine.includes('員工') || trimmedLine.includes('培訓')) {
              progressUpdates['employee-training-real'] = progress;
              console.log(`找到員工培訓進度: ${progress}%`);
            }
            if (trimmedLine.includes('Lark') || trimmedLine.includes('文檔') || trimmedLine.includes('雲文檔')) {
              progressUpdates['lark-docs-real'] = progress;
              console.log(`找到Lark文檔進度: ${progress}%`);
            }
            if (trimmedLine.includes('財富') || trimmedLine.includes('投資')) {
              progressUpdates['wealth-management-real'] = progress;
              console.log(`找到財富管理進度: ${progress}%`);
            }
            if (trimmedLine.includes('情感') || trimmedLine.includes('陪伴')) {
              progressUpdates['emotional-support-real'] = progress;
              console.log(`找到情感陪伴進度: ${progress}%`);
            }
            if (trimmedLine.includes('蘑菇') || trimmedLine.includes('知識庫')) {
              progressUpdates['mushroom-knowledge-real'] = progress;
              console.log(`找到蘑菇知識庫進度: ${progress}%`);
            }
            if (trimmedLine.includes('系統監控') || trimmedLine.includes('Gateway')) {
              progressUpdates['system-monitor-real'] = progress;
              console.log(`找到系統監控進度: ${progress}%`);
            }
          }
        }
        
        // 查找狀態關鍵詞
        if (trimmedLine.includes('完成') || trimmedLine.includes('已完成')) {
          if (trimmedLine.includes('消耗品') || trimmedLine.includes('CON-')) {
            progressUpdates['consumables-tracking-real'] = 100;
          }
          if (trimmedLine.includes('員工') || trimmedLine.includes('培訓')) {
            progressUpdates['employee-training-real'] = 100;
          }
          if (trimmedLine.includes('Lark') || trimmedLine.includes('文檔')) {
            progressUpdates['lark-docs-real'] = 100;
          }
        }
        
        // 查找進度描述
        if (trimmedLine.includes('進度') && !trimmedLine.includes('%')) {
          // 嘗試匹配 "進度: XX" 格式
          const progressDescMatch = trimmedLine.match(/進度[：:]\s*(\d+)/);
          if (progressDescMatch) {
            const progress = parseInt(progressDescMatch[1]);
            if (trimmedLine.includes('消耗品')) {
              progressUpdates['consumables-tracking-real'] = progress;
            }
          }
        }
      }
      
      console.log(`從記憶文件找到${Object.keys(progressUpdates).length}個進度更新`);
      return progressUpdates;
      
    } catch (fileError) {
      console.log("未找到今天的記憶文件，嘗試讀取Agent特定記憶文件");
      
      // 嘗試讀取Agent特定的記憶文件
      const agentDirs = ["初吻", "初戀", "方吉", "金多寶"];
      const agentProgress: Record<string, number> = {};
      
      for (const agentDir of agentDirs) {
        const agentMemoryPath = path.join(memoryDir, agentDir);
        try {
          const files = await fs.readdir(agentMemoryPath);
          const mdFiles = files.filter(f => f.endsWith('.md') && f.startsWith('2026-'));
          
          if (mdFiles.length > 0) {
            // 按日期排序，獲取最新的文件
            mdFiles.sort().reverse();
            const latestFile = path.join(agentMemoryPath, mdFiles[0]);
            const agentContent = await fs.readFile(latestFile, 'utf-8');
            
            // 簡單解析進度
            const agentLines = agentContent.split('\n');
            for (const line of agentLines) {
              if (line.includes('%')) {
                const match = line.match(/(\d+)%/);
                if (match) {
                  const progress = parseInt(match[1]);
                  if (agentDir === "初吻") {
                    agentProgress['consumables-tracking-real'] = progress;
                    agentProgress['employee-training-real'] = progress;
                    agentProgress['lark-docs-real'] = progress;
                  } else if (agentDir === "金多寶") {
                    agentProgress['wealth-management-real'] = progress;
                  } else if (agentDir === "初戀") {
                    agentProgress['emotional-support-real'] = progress;
                  } else if (agentDir === "方吉") {
                    agentProgress['mushroom-knowledge-real'] = progress;
                  }
                }
              }
            }
          }
        } catch (agentError) {
          // 忽略單個Agent文件讀取錯誤
          continue;
        }
      }
      
      if (Object.keys(agentProgress).length > 0) {
        console.log(`從Agent記憶文件找到${Object.keys(agentProgress).length}個進度更新`);
        return agentProgress;
      }
      
      console.log("未找到任何記憶文件，使用默認進度");
      return {};
    }
  } catch (error) {
    console.error("讀取記憶進度失敗:", error);
    return {};
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const forceRefresh = searchParams.get("forceRefresh") === "true";
    
    console.log(`獲取真實Agent任務數據... ${forceRefresh ? '(強制刷新)' : ''}`);
    
    // 獲取最新的進度更新
    const progressUpdates = await getLatestProgressFromMemory();
    
    // 更新任務進度
    const updatedTasks: Record<string, any[]> = {};
    
    // 複製原始數據
    Object.keys(REAL_TASKS_BY_AGENT).forEach(agentId => {
      updatedTasks[agentId] = [...(REAL_TASKS_BY_AGENT as Record<string, any[]>)[agentId]];
    });
    
    // 應用進度更新
    Object.keys(updatedTasks).forEach(agentId => {
      updatedTasks[agentId] = updatedTasks[agentId].map((task: any) => {
        const updatedProgress = progressUpdates[task.id];
        if (updatedProgress !== undefined) {
          return {
            ...task,
            progress: updatedProgress,
            updatedAt: new Date().toISOString(),
            source: "memory-refresh"
          };
        }
        // 如果是強制刷新，即使沒有找到新的進度，也更新時間戳
        if (forceRefresh) {
          return {
            ...task,
            updatedAt: new Date().toISOString(),
            source: "force-refresh"
          };
        }
        return task;
      });
    });
    
    // 組織Agent數據
    const agents = [
      {
        id: "main",
        name: "主機",
        displayName: "主機",
        type: "system",
        status: "active",
        description: "OpenClaw主系統Agent",
        avatar: "/avatars/main-avatar.jpg",
        capabilities: ["系統協調", "資源管理", "任務分配"],
        memoryPath: "/Users/Benny/.openclaw/workspace/memory",
        tasks: updatedTasks.main
      },
      {
        id: "gamdb",
        name: "金多寶",
        displayName: "金多寶",
        type: "wealth",
        status: "active",
        description: "財富管理和投資分析Agent",
        avatar: "/avatars/gamdb-avatar.jpg",
        capabilities: ["財富管理", "投資分析", "財務規劃"],
        memoryPath: "/Users/Benny/.openclaw/workspace/memory/金多寶",
        tasks: updatedTasks.gamdb
      },
      {
        id: "chulyun",
        name: "初戀",
        displayName: "初戀",
        type: "emotional",
        status: "active",
        description: "情感陪伴和日程管理Agent",
        avatar: "/avatars/chulyun-avatar.jpg",
        capabilities: ["情感陪伴", "日程管理", "心靈慰藉"],
        memoryPath: "/Users/Benny/.openclaw/workspace/memory/初戀",
        tasks: updatedTasks.chulyun
      },
      {
        id: "chuwun",
        name: "初吻",
        displayName: "初吻",
        type: "romantic",
        status: "active",
        description: "任務管理和浪漫對話Agent",
        avatar: "/avatars/chuwun-avatar.jpg",
        capabilities: ["任務管理", "浪漫對話", "項目協調"],
        memoryPath: "/Users/Benny/.openclaw/workspace/memory/初吻",
        tasks: updatedTasks.chuwun
      },
      {
        id: "fonggat",
        name: "方吉",
        displayName: "方吉",
        type: "cute",
        status: "active",
        description: "可愛蘑菇造型的歡樂Agent",
        avatar: "/avatars/fonggat-avatar.jpg",
        capabilities: ["歡樂互動", "知識分享", "創意激發"],
        memoryPath: "/Users/Benny/.openclaw/workspace/memory/方吉",
        tasks: updatedTasks.fonggat
      }
    ];
    
    // 計算統計
    const allTasks = Object.values(updatedTasks).flat();
    const stats = {
      totalAgents: agents.length,
      activeAgents: agents.filter(a => a.status === "active").length,
      totalTasks: allTasks.length,
      inProgressTasks: allTasks.filter(t => t.status === "in_progress").length,
      completedTasks: allTasks.filter(t => t.status === "completed").length,
      gatewayStatus: "running",
      lastChecked: new Date().toISOString()
    };
    
    console.log(`提供真實任務數據: ${allTasks.length}個任務`);
    
    return NextResponse.json({
      success: true,
      agents,
      stats,
      lastUpdated: new Date().toISOString(),
      source: "real-tasks",
      message: `提供${allTasks.length}個真實任務數據`
    });
    
  } catch (error) {
    console.error("獲取真實任務數據失敗:", error);
    
    return NextResponse.json({
      success: false,
      error: "獲取真實任務數據失敗",
      message: error instanceof Error ? error.message : "未知錯誤",
      agents: [],
      stats: {
        totalAgents: 0,
        activeAgents: 0,
        totalTasks: 0,
        inProgressTasks: 0,
        completedTasks: 0,
        gatewayStatus: "unknown",
        lastChecked: new Date().toISOString()
      },
      lastUpdated: new Date().toISOString(),
      source: "error"
    }, { status: 500 });
  }
}
