import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

// 改進的任務進度解析器
class TaskProgressParser {
  private debugLogs: string[] = [];
  private progressUpdates: Record<string, number> = {};
  private statusUpdates: Record<string, string> = {};

  // 任務關鍵詞映射
  private taskKeywords: Record<string, string[]> = {
    'consumables-tracking-real': ['消耗品', 'CON-', '封條', '鋼砂', '洗樽水', '噴漆', '鋁牌'],
    'employee-training-real': ['員工', '培訓', '訓練', 'training', '新人', '入職'],
    'lark-docs-real': ['Lark', '文檔', '雲文檔', '供應商', '入庫', 'lark'],
    'wealth-management-real': ['財富', '投資', '理財', '資產', '財務', '金多寶'],
    'emotional-support-real': ['情感', '陪伴', '心靈', '情緒', '心理', '初戀'],
    'mushroom-knowledge-real': ['蘑菇', '知識庫', 'mushroom', '菇類', '方吉'],
    'system-monitor-real': ['系統', '監控', 'gateway', '維護', '主機', '伺服器']
  };

  // 解析單行文本
  parseLine(line: string): void {
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.length < 3) return;

    this.debugLogs.push(`解析行: ${trimmedLine.substring(0, 60)}`);

    // 檢查是否包含百分比
    if (trimmedLine.includes('%')) {
      this.extractProgress(trimmedLine);
    }

    // 檢查狀態關鍵詞
    this.extractStatus(trimmedLine);
  }

  // 提取進度百分比
  private extractProgress(line: string): void {
    // 支持多種格式:
    // - "任務名稱65%"
    // - "任務名稱: 65%"
    // - "任務名稱 - 65%"
    // - "任務名稱進度 65%"
    // - "進度：65%"
    
    const progressMatches = line.match(/(\d+)%/g);
    if (!progressMatches || progressMatches.length === 0) return;

    // 使用最後一個匹配到的百分比（通常是最準確的）
    const lastMatch = progressMatches[progressMatches.length - 1];
    const progress = parseInt(lastMatch);

    if (isNaN(progress) || progress < 0 || progress > 100) return;

    this.debugLogs.push(`  找到進度: ${progress}%`);

    const lowerLine = line.toLowerCase();

    // 檢查每個任務的關鍵詞
    for (const [taskId, keywords] of Object.entries(this.taskKeywords)) {
      for (const keyword of keywords) {
        if (lowerLine.includes(keyword.toLowerCase())) {
          this.progressUpdates[taskId] = progress;
          this.debugLogs.push(`  ✅ 識別到 ${taskId}: ${progress}%`);
          break;
        }
      }
    }

    // 如果一行中有多個任務和百分比，嘗試智能匹配
    if (progressMatches.length > 1) {
      this.parseMultipleProgress(line, progressMatches);
    }
  }

  // 解析一行中的多個進度
  private parseMultipleProgress(line: string, matches: RegExpMatchArray): void {
    // 例如: "初吻Agent: 4個真實任務 (消耗品追蹤65%、員工培訓60%、Lark文檔80%、安全問答100%)"
    const parts = line.split(/[、，,]/);
    
    for (const part of parts) {
      const progressMatch = part.match(/(\d+)%/);
      if (!progressMatch) continue;

      const progress = parseInt(progressMatch[1]);
      const lowerPart = part.toLowerCase();

      for (const [taskId, keywords] of Object.entries(this.taskKeywords)) {
        for (const keyword of keywords) {
          if (lowerPart.includes(keyword.toLowerCase())) {
            this.progressUpdates[taskId] = progress;
            this.debugLogs.push(`  ✅ 多進度解析 - ${taskId}: ${progress}%`);
            break;
          }
        }
      }
    }
  }

  // 提取任務狀態
  private extractStatus(line: string): void {
    const lowerLine = line.toLowerCase();
    
    // 完成狀態關鍵詞
    const completionKeywords = ['完成', '已完成', 'done', 'finished', '結束'];
    const isCompleted = completionKeywords.some(kw => lowerLine.includes(kw));
    
    if (!isCompleted) return;

    for (const [taskId, keywords] of Object.entries(this.taskKeywords)) {
      for (const keyword of keywords) {
        if (lowerLine.includes(keyword.toLowerCase())) {
          this.statusUpdates[taskId] = 'completed';
          this.progressUpdates[taskId] = 100; // 完成時設為100%
          this.debugLogs.push(`  ✅ ${taskId} 標記為已完成`);
          break;
        }
      }
    }
  }

  // 獲取結果
  getResults() {
    return {
      progressUpdates: this.progressUpdates,
      statusUpdates: this.statusUpdates,
      debugLogs: this.debugLogs
    };
  }
}

// 從真實記憶文件讀取最新任務進度
async function readTaskProgressFromMemory() {
  try {
    const memoryDir = "/Users/Benny/.openclaw/workspace/memory";
    const today = new Date().toISOString().split('T')[0].replace(/-/g, '-');
    
    console.log(`從記憶文件讀取任務進度 (日期: ${today})...`);
    
    const results = {
      filesRead: 0,
      progressUpdates: {} as Record<string, number>,
      taskStatusUpdates: {} as Record<string, string>,
      latestNotes: [] as string[],
      debugInfo: [] as string[]
    };

    const parser = new TaskProgressParser();
    
    // 1. 讀取今天的全局記憶文件
    const todayFile = path.join(memoryDir, `${today}.md`);
    try {
      const content = await fs.readFile(todayFile, 'utf-8');
      results.filesRead++;
      
      const lines = content.split('\n');
      console.log(`讀取今日記憶文件: ${lines.length}行`);
      results.debugInfo.push(`📄 今日記憶文件: ${lines.length}行`);
      
      for (const line of lines) {
        parser.parseLine(line);
        
        // 收集最新筆記
        const trimmedLine = line.trim();
        if ((trimmedLine.startsWith('- ') || trimmedLine.startsWith('• ') || 
             trimmedLine.startsWith('* ')) && trimmedLine.length > 5) {
          results.latestNotes.push(trimmedLine);
        }
      }
    } catch (error) {
      console.log("今日記憶文件不存在或無法讀取");
      results.debugInfo.push(`⚠️ 今日記憶文件不存在`);
    }

    // 2. 讀取定時檢查記錄
    const checkRecordFile = path.join(memoryDir, "定時檢查記錄.md");
    try {
      const content = await fs.readFile(checkRecordFile, 'utf-8');
      results.filesRead++;
      
      const lines = content.split('\n');
      console.log(`讀取定時檢查記錄: ${lines.length}行`);
      results.debugInfo.push(`📄 定時檢查記錄: ${lines.length}行`);
      
      for (const line of lines) {
        parser.parseLine(line);
      }
    } catch (error) {
      console.log("定時檢查記錄不存在");
    }
    
    // 3. 讀取Agent特定記憶文件
    const agentDirs = ["初吻", "初戀", "方吉", "金多寶"];
    for (const agentDir of agentDirs) {
      const agentPath = path.join(memoryDir, agentDir);
      try {
        const files = await fs.readdir(agentPath);
        const mdFiles = files.filter(f => f.endsWith('.md') && f.startsWith('2026-'));
        
        if (mdFiles.length > 0) {
          mdFiles.sort().reverse();
          const latestFile = path.join(agentPath, mdFiles[0]);
          const content = await fs.readFile(latestFile, 'utf-8');
          results.filesRead++;
          
          console.log(`讀取${agentDir}Agent記憶文件: ${mdFiles[0]}`);
          results.debugInfo.push(`📄 ${agentDir}Agent: ${mdFiles[0]}`);
          
          const lines = content.split('\n');
          for (const line of lines) {
            parser.parseLine(line);
          }
        }
      } catch (error) {
        console.log(`無法讀取${agentDir}Agent記憶文件`);
      }
    }

    // 獲取解析結果
    const parseResults = parser.getResults();
    results.progressUpdates = parseResults.progressUpdates;
    results.taskStatusUpdates = parseResults.statusUpdates;
    results.debugInfo.push(...parseResults.debugLogs);
    
    console.log(`記憶文件讀取完成: ${results.filesRead}個文件`);
    console.log(`進度更新: ${Object.keys(results.progressUpdates).length}個`);
    console.log(`狀態更新: ${Object.keys(results.taskStatusUpdates).length}個`);
    
    results.debugInfo.push(`📊 總計: ${results.filesRead}個文件, ${Object.keys(results.progressUpdates).length}個進度更新`);
    
    return results;
    
  } catch (error) {
    console.error("讀取記憶文件失敗:", error);
    return {
      filesRead: 0,
      progressUpdates: {},
      taskStatusUpdates: {},
      latestNotes: [],
      debugInfo: [`❌ 錯誤: ${error}`]
    };
  }
}

// 更新任務數據
function updateTasksWithMemoryData(tasks: any[], memoryData: any) {
  const updatedTasks = [...tasks];
  let updateCount = 0;
  
  // 更新進度
  Object.entries(memoryData.progressUpdates).forEach(([taskId, progress]) => {
    const taskIndex = updatedTasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
      const oldProgress = updatedTasks[taskIndex].progress;
      if (oldProgress !== progress) {
        updatedTasks[taskIndex] = {
          ...updatedTasks[taskIndex],
          progress: progress as number,
          updatedAt: new Date().toISOString(),
          source: "memory-update"
        };
        updateCount++;
        console.log(`🔄 更新任務 ${taskId} 進度: ${oldProgress}% → ${progress}%`);
      }
    }
  });
  
  // 更新狀態
  Object.entries(memoryData.taskStatusUpdates).forEach(([taskId, status]) => {
    const taskIndex = updatedTasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
      const oldStatus = updatedTasks[taskIndex].status;
      if (oldStatus !== status) {
        updatedTasks[taskIndex] = {
          ...updatedTasks[taskIndex],
          status: status as string,
          progress: 100, // 完成時設為100%
          updatedAt: new Date().toISOString(),
          source: "memory-status-update"
        };
        updateCount++;
        console.log(`🔄 更新任務 ${taskId} 狀態: ${oldStatus} → ${status}`);
      }
    }
  });
  
  return { tasks: updatedTasks, updateCount };
}

export async function GET(request: NextRequest) {
  try {
    console.log("🚀 開始從記憶文件刷新任務數據...");
    
    // 從記憶文件讀取最新數據
    const memoryData = await readTaskProgressFromMemory();
    
    // 基礎任務數據
    const baseTasks = {
      chuwun: [
        {
          id: "consumables-tracking-real",
          title: "消耗品追蹤系統",
          description: "6個子項目的物料追蹤和管理：缸車用封條、打砂機用鋼砂、美都洗樽水、樽用封條、試壓到期鋁牌、翻新樽用噴漆",
          status: "in_progress",
          priority: "high",
          progress: memoryData.progressUpdates['consumables-tracking-real'] || 65,
          createdAt: "2026-03-01T00:00:00.000Z",
          updatedAt: new Date().toISOString(),
          agentId: "chuwun",
          agentName: "初吻",
          source: "memory-refresh",
          subtasks: [
            { id: "con-001-1", title: "CON-001：缸車用封條", status: "in_progress", description: "🔄 行政部處理供應商入庫，等待吳嘉駒確認" },
            { id: "con-001-2", title: "CON-002：打砂機用鋼砂", status: "in_progress", description: "🔍 等待吳嘉駒確認質量標準" },
            { id: "con-001-3", title: "CON-003：美都洗樽水", status: "in_progress", description: "🔄 原供應商不降價，正在尋找新方案" },
            { id: "con-001-4", title: "CON-004：樽用封條", status: "in_progress", description: "🔍 找到替代品，待評估質量和價格" },
            { id: "con-001-5", title: "CON-005：試壓到期鋁牌", status: "in_progress", description: "🔍 尋找合適供應商中" },
            { id: "con-001-6", title: "CON-006：翻新樽用噴漆", status: "in_progress", description: "🔍 尋找中，需要符合安全標準" }
          ]
        },
        {
          id: "lark-docs-real",
          title: "Lark雲文檔整理任務",
          description: "行政部處理供應商入庫資料，建立標準化文檔結構",
          status: memoryData.taskStatusUpdates['lark-docs-real'] || "in_progress",
          priority: "medium",
          progress: memoryData.progressUpdates['lark-docs-real'] || 80,
          createdAt: "2026-03-03T00:00:00.000Z",
          updatedAt: new Date().toISOString(),
          agentId: "chuwun",
          agentName: "初吻",
          source: "memory-refresh",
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
          status: memoryData.taskStatusUpdates['employee-training-real'] || "in_progress",
          priority: "high",
          progress: memoryData.progressUpdates['employee-training-real'] || 60,
          createdAt: "2026-03-05T00:00:00.000Z",
          updatedAt: new Date().toISOString(),
          agentId: "chuwun",
          agentName: "初吻",
          source: "memory-refresh",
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
          status: memoryData.taskStatusUpdates['safety-qa-real'] || "completed",
          priority: "high",
          progress: memoryData.progressUpdates['safety-qa-real'] || 100,
          createdAt: "2026-02-28T00:00:00.000Z",
          updatedAt: new Date().toISOString(),
          agentId: "chuwun",
          agentName: "初吻",
          source: "memory-refresh",
          completionNotes: "✅ 已完成所有問答題整理，已提交審核"
        }
      ],
      gamdb: [
        {
          id: "wealth-management-real",
          title: "財富管理系統",
          description: "建立個人財富追蹤和管理系統，包括資產盤點、投資組合分析、風險評估",
          status: memoryData.taskStatusUpdates['wealth-management-real'] || "in_progress",
          priority: "high",
          progress: memoryData.progressUpdates['wealth-management-real'] || 60,
          createdAt: "2026-03-05T00:00:00.000Z",
          updatedAt: new Date().toISOString(),
          agentId: "gamdb",
          agentName: "金多寶",
          source: "memory-refresh",
          subtasks: [
            { id: "wealth-1", title: "資產盤點", status: "completed", description: "✅ 已完成所有資產盤點" },
            { id: "wealth-2", title: "投資組合分析", status: "in_progress", description: "🔄 分析當前投資組合表現" },
            { id: "wealth-3", title: "風險評估", status: "pending", description: "⏳ 等待分析完成後進行" }
          ]
        }
      ],
      chulyun: [
        {
          id: "emotional-support-real",
          title: "情感陪伴系統",
          description: "建立情感支持和陪伴機制，包括情感日誌、陪伴對話、心情分析",
          status: memoryData.taskStatusUpdates['emotional-support-real'] || "in_progress",
          priority: "medium",
          progress: memoryData.progressUpdates['emotional-support-real'] || 75,
          createdAt: "2026-03-02T00:00:00.000Z",
          updatedAt: new Date().toISOString(),
          agentId: "chulyun",
          agentName: "初戀",
          source: "memory-refresh",
          subtasks: [
            { id: "emotion-1", title: "情感日誌系統", status: "completed", description: "✅ 已建立情感日誌記錄系統" },
            { id: "emotion-2", title: "陪伴對話優化", status: "in_progress", description: "🔄 優化對話算法和回應機制" },
            { id: "emotion-3", title: "心情分析算法", status: "pending", description: "⏳ 等待對話數據積累" }
          ]
        }
      ],
      fonggat: [
        {
          id: "mushroom-knowledge-real",
          title: "蘑菇知識庫建設",
          description: "建立完整的蘑菇種類和特性知識庫，包括食用蘑菇、藥用蘑菇、有毒蘑菇",
          status: memoryData.taskStatusUpdates['mushroom-knowledge-real'] || "in_progress",
          priority: "medium",
          progress: memoryData.progressUpdates['mushroom-knowledge-real'] || 55,
          createdAt: "2026-03-04T00:00:00.000Z",
          updatedAt: new Date().toISOString(),
          agentId: "fonggat",
          agentName: "方吉",
          source: "memory-refresh",
          subtasks: [
            { id: "mushroom-1", title: "蘑菇種類收集", status: "completed", description: "✅ 已收集100+種蘑菇資料" },
            { id: "mushroom-2", title: "特性數據整理", status: "in_progress", description: "🔄 整理蘑菇特性、用途、注意事項" },
            { id: "mushroom-3", title: "互動問答系統", status: "pending", description: "⏳ 等待數據整理完成" }
          ]
        }
      ],
      main: [
        {
          id: "system-monitor-real",
          title: "系統監控與維護",
          description: "監控OpenClaw Gateway狀態和系統資源，確保系統穩定運行",
          status: memoryData.taskStatusUpdates['system-monitor-real'] || "in_progress",
          priority: "high",
          progress: memoryData.progressUpdates['system-monitor-real'] || 85,
          createdAt: "2026-03-01T00:00:00.000Z",
          updatedAt: new Date().toISOString(),
          agentId: "main",
          agentName: "主機",
          source: "memory-refresh",
          subtasks: [
            { id: "monitor-1", title: "Gateway健康檢查", status: "completed", description: "✅ Gateway運行正常 (PID 30427)" },
            { id: "monitor-2", title: "系統資源監控", status: "in_progress", description: "🔄 監控CPU、記憶體、磁盤使用情況" },
            { id: "monitor-3", title: "日誌分析", status: "in_progress", description: "🔄 分析系統日誌，排查潛在問題" }
          ]
        }
      ]
    };
    
    // 使用記憶數據更新任務
    const updatedTasks = { ...baseTasks };
    let totalUpdateCount = 0;
    
    Object.keys(updatedTasks).forEach(agentId => {
      const { tasks, updateCount } = updateTasksWithMemoryData(
        updatedTasks[agentId as keyof typeof baseTasks],
        memoryData
      );
      updatedTasks[agentId as keyof typeof baseTasks] = tasks;
      totalUpdateCount += updateCount;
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
        avatar: "🤖",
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
        avatar: "💰",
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
        avatar: "❤️",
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
        avatar: "💋",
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
        avatar: "🍄",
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
      memoryFilesRead: memoryData.filesRead,
      progressUpdates: Object.keys(memoryData.progressUpdates).length,
      actualUpdates: totalUpdateCount,
      lastChecked: new Date().toISOString()
    };
    
    console.log(`✅ 記憶刷新完成: ${stats.totalTasks}個任務, ${stats.actualUpdates}個實際更新`);
    
    return NextResponse.json({
      success: true,
      agents,
      stats,
      memoryData: {
        filesRead: memoryData.filesRead,
        progressUpdates: memoryData.progressUpdates,
        taskStatusUpdates: memoryData.taskStatusUpdates,
        latestNotes: memoryData.latestNotes.slice(0, 5),
        debugInfo: memoryData.debugInfo
      },
      lastUpdated: new Date().toISOString(),
      source: "memory-refresh",
      message: `從${memoryData.filesRead}個記憶文件讀取，發現${Object.keys(memoryData.progressUpdates).length}個進度更新，${totalUpdateCount}個任務實際更新`
    });
    
  } catch (error) {
    console.error("從記憶文件刷新任務數據失敗:", error);
    
    return NextResponse.json({
      success: false,
      error: "從記憶文件刷新任務數據失敗",
      message: error instanceof Error ? error.message : "未知錯誤",
      agents: [],
      stats: {
        totalAgents: 0,
        activeAgents: 0,
        totalTasks: 0,
        inProgressTasks: 0,
        completedTasks: 0,
        memoryFilesRead: 0,
        progressUpdates: 0,
        actualUpdates: 0,
        lastChecked: new Date().toISOString()
      },
      lastUpdated: new Date().toISOString(),
      source: "error"
    }, { status: 500 });
  }
}
