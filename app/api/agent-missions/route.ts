import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

// 從真實任務API獲取數據
async function getRealAgentData() {
  try {
    // 嘗試從真實任務API獲取數據
    const realTasksResponse = await fetch("http://localhost:3000/api/agent-missions/real-tasks");
    if (realTasksResponse.ok) {
      const realTasksData = await realTasksResponse.json();
      if (realTasksData.success) {
        console.log("使用真實任務數據");
        return realTasksData;
      }
    }
  } catch (error) {
    console.log("真實任務API不可用，嘗試同步API:", error);
  }
  
  try {
    // 如果真實任務API失敗，嘗試同步API
    const syncResponse = await fetch("http://localhost:3000/api/agent-missions/sync");
    if (syncResponse.ok) {
      const syncData = await syncResponse.json();
      if (syncData.success) {
        console.log("使用同步數據");
        return syncData;
      }
    }
  } catch (error) {
    console.log("同步API也不可用，使用默認數據:", error);
  }
  
  // 如果所有API都失敗，使用默認數據
  return {
    success: true,
    agents: REAL_SUB_AGENTS,
    stats: {
      totalAgents: REAL_SUB_AGENTS.length,
      activeAgents: REAL_SUB_AGENTS.filter(a => a.status === "active").length,
      totalTasks: REAL_SUB_AGENTS.reduce((sum, agent) => sum + agent.tasks.length, 0),
      inProgressTasks: REAL_SUB_AGENTS.reduce((sum, agent) => 
        sum + agent.tasks.filter(t => t.status === "in_progress").length, 0),
      completedTasks: REAL_SUB_AGENTS.reduce((sum, agent) => 
        sum + agent.tasks.filter(t => t.status === "completed").length, 0)
    },
    lastUpdated: new Date().toISOString()
  };
}

// 真實Sub Agents數據（備用）
const REAL_SUB_AGENTS = [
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
    tasks: [
      {
        id: "system-monitor",
        title: "系統監控與維護",
        description: "監控OpenClaw Gateway狀態和系統資源",
        status: "in_progress",
        priority: "high",
        progress: 85,
        createdAt: "2026-03-01T00:00:00.000Z",
        updatedAt: "2026-03-09T10:30:00.000Z",
        subtasks: [
          { id: "monitor-1", title: "Gateway健康檢查", status: "completed" },
          { id: "monitor-2", title: "系統資源監控", status: "in_progress" },
          { id: "monitor-3", title: "日誌分析", status: "in_progress" }
        ]
      },
      {
        id: "agent-coordination",
        title: "Agent協調管理",
        description: "協調各Sub Agent的工作分配和資源共享",
        status: "in_progress",
        priority: "medium",
        progress: 70,
        createdAt: "2026-03-03T00:00:00.000Z",
        updatedAt: "2026-03-09T11:20:00.000Z"
      }
    ]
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
    tasks: [
      {
        id: "wealth-management",
        title: "財富管理系統",
        description: "建立個人財富追蹤和管理系統",
        status: "in_progress",
        priority: "high",
        progress: 60,
        createdAt: "2026-03-05T00:00:00.000Z",
        updatedAt: "2026-03-09T09:45:00.000Z",
        subtasks: [
          { id: "wealth-1", title: "資產盤點", status: "completed" },
          { id: "wealth-2", title: "投資組合分析", status: "in_progress" },
          { id: "wealth-3", title: "風險評估", status: "pending" }
        ]
      },
      {
        id: "investment-research",
        title: "投資機會研究",
        description: "研究潛在投資機會和市場趨勢",
        status: "in_progress",
        priority: "medium",
        progress: 40,
        createdAt: "2026-03-07T00:00:00.000Z",
        updatedAt: "2026-03-09T10:15:00.000Z"
      }
    ]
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
    tasks: [
      {
        id: "emotional-support",
        title: "情感陪伴系統",
        description: "建立情感支持和陪伴機制",
        status: "in_progress",
        priority: "medium",
        progress: 75,
        createdAt: "2026-03-02T00:00:00.000Z",
        updatedAt: "2026-03-09T11:10:00.000Z",
        subtasks: [
          { id: "emotion-1", title: "情感日誌系統", status: "completed" },
          { id: "emotion-2", title: "陪伴對話優化", status: "in_progress" },
          { id: "emotion-3", title: "心情分析算法", status: "pending" }
        ]
      },
      {
        id: "schedule-management",
        title: "日程管理優化",
        description: "優化個人日程管理和提醒系統",
        status: "completed",
        priority: "low",
        progress: 100,
        createdAt: "2026-02-28T00:00:00.000Z",
        updatedAt: "2026-03-07T14:30:00.000Z"
      }
    ]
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
    tasks: [
      {
        id: "consumables-tracking",
        title: "消耗品追蹤系統",
        description: "6個子項目的物料追蹤和管理",
        status: "in_progress",
        priority: "high",
        progress: 65,
        createdAt: "2026-03-01T00:00:00.000Z",
        updatedAt: "2026-03-09T10:30:00.000Z",
        subtasks: [
          { id: "con-001-1", title: "CON-001：缸車用封條", status: "in_progress", description: "🔄 行政部處理供應商入庫" },
          { id: "con-001-2", title: "CON-002：打砂機用鋼砂", status: "in_progress", description: "🔍 等待吳嘉駒確認質量" },
          { id: "con-001-3", title: "CON-003：美都洗樽水", status: "in_progress", description: "🔄 原供應商不降價，尋找新方案" },
          { id: "con-001-4", title: "CON-004：樽用封條", status: "in_progress", description: "🔍 找到替代品，待評估" },
          { id: "con-001-5", title: "CON-005：試壓到期鋁牌", status: "in_progress", description: "🔍 尋找中" },
          { id: "con-001-6", title: "CON-006：翻新樽用噴漆", status: "in_progress", description: "🔍 尋找中" }
        ]
      },
      {
        id: "lark-docs",
        title: "Lark雲文檔整理任務",
        description: "行政部處理供應商入庫資料",
        status: "in_progress",
        priority: "medium",
        progress: 80,
        createdAt: "2026-03-03T00:00:00.000Z",
        updatedAt: "2026-03-09T14:20:00.000Z",
        subtasks: [
          { id: "lark-1", title: "結構分析", status: "completed" },
          { id: "lark-2", title: "操作指南編寫", status: "completed" },
          { id: "lark-3", title: "供應商資料整理", status: "in_progress" }
        ]
      },
      {
        id: "employee-training",
        title: "員工培訓任務",
        description: "新員工入職培訓和技能提升",
        status: "in_progress",
        priority: "high",
        progress: 60,
        createdAt: "2026-03-05T00:00:00.000Z",
        updatedAt: "2026-03-09T11:30:00.000Z",
        subtasks: [
          { id: "training-1", title: "培訓材料準備", status: "completed" },
          { id: "training-2", title: "培訓日程安排", status: "in_progress" },
          { id: "training-3", title: "培訓效果評估", status: "pending" }
        ]
      },
      {
        id: "safety-qa",
        title: "油台安全作業問答題整理",
        description: "6個關鍵問題，詳細版+快速參考版",
        status: "completed",
        priority: "high",
        progress: 100,
        createdAt: "2026-02-28T00:00:00.000Z",
        updatedAt: "2026-03-07T16:45:00.000Z"
      }
    ]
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
    tasks: [
      {
        id: "mushroom-knowledge",
        title: "蘑菇知識庫建設",
        description: "建立完整的蘑菇種類和特性知識庫",
        status: "in_progress",
        priority: "medium",
        progress: 55,
        createdAt: "2026-03-04T00:00:00.000Z",
        updatedAt: "2026-03-09T09:20:00.000Z",
        subtasks: [
          { id: "mushroom-1", title: "蘑菇種類收集", status: "completed" },
          { id: "mushroom-2", title: "特性數據整理", status: "in_progress" },
          { id: "mushroom-3", title: "互動問答系統", status: "pending" }
        ]
      },
      {
        id: "happy-interaction",
        title: "歡樂互動系統",
        description: "開發有趣的表情和互動功能",
        status: "in_progress",
        priority: "low",
        progress: 30,
        createdAt: "2026-03-06T00:00:00.000Z",
        updatedAt: "2026-03-09T08:45:00.000Z"
      }
    ]
  }
];

// 從記憶文件讀取最新任務狀態的輔助函數
async function readLatestTasksFromMemory(memoryPath: string): Promise<any[]> {
  try {
    // 嘗試讀取最新的記憶文件
    const files = await fs.readdir(memoryPath);
    const mdFiles = files.filter(f => f.endsWith('.md') && f.startsWith('2026-'));
    
    if (mdFiles.length === 0) return [];
    
    // 按日期排序，獲取最新的文件
    mdFiles.sort().reverse();
    const latestFile = path.join(memoryPath, mdFiles[0]);
    const content = await fs.readFile(latestFile, 'utf-8');
    
    // 簡單解析任務信息（這裡可以根據實際格式調整）
    const tasks: any[] = [];
    const lines = content.split('\n');
    
    for (const line of lines) {
      if (line.includes('任務') || line.includes('task') || line.includes('Task')) {
        // 這裡可以添加更複雜的解析邏輯
        tasks.push({
          title: line.trim(),
          status: "in_progress",
          priority: "medium",
          progress: 50,
          updatedAt: new Date().toISOString()
        });
      }
    }
    
    return tasks.slice(0, 3); // 返回最多3個任務
  } catch (error) {
    console.error(`讀取記憶文件失敗: ${memoryPath}`, error);
    return [];
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const agentId = searchParams.get("agentId");
    
    // 獲取真實Agent數據
    const realData = await getRealAgentData();
    
    let filteredAgents = realData.agents;
    if (agentId) {
      filteredAgents = realData.agents.filter((agent: any) => agent.id === agentId);
    }
    
    return NextResponse.json({
      success: true,
      agents: filteredAgents,
      stats: realData.stats,
      lastUpdated: realData.lastUpdated,
      source: realData.source || "default"
    });
  } catch (error) {
    console.error("獲取Agent任務數據失敗:", error);
    
    // 錯誤時返回備用數據
    const agents = REAL_SUB_AGENTS;
    const stats = {
      totalAgents: agents.length,
      activeAgents: agents.filter(a => a.status === "active").length,
      totalTasks: agents.reduce((sum, agent) => sum + agent.tasks.length, 0),
      inProgressTasks: agents.reduce((sum, agent) => 
        sum + agent.tasks.filter(t => t.status === "in_progress").length, 0),
      completedTasks: agents.reduce((sum, agent) => 
        sum + agent.tasks.filter(t => t.status === "completed").length, 0)
    };
    
    return NextResponse.json({ 
      success: false, 
      error: "獲取Agent任務數據失敗，使用備用數據",
      agents: agents,
      stats,
      lastUpdated: new Date().toISOString(),
      source: "fallback"
    }, { status: 500 });
  }
}