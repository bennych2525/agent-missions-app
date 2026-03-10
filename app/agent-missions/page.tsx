"use client";

import { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";

interface SubTask {
  id: string;
  title: string;
  status: "pending" | "in_progress" | "completed";
  description?: string;
}

interface Task {
  id: string;
  title: string;
  description: string;
  status: "pending" | "in_progress" | "completed";
  priority: "low" | "medium" | "high" | "urgent";
  progress: number;
  createdAt: string;
  updatedAt: string;
  subtasks?: SubTask[];
}

interface Agent {
  id: string;
  name: string;
  displayName: string;
  type: string;
  status: "active" | "idle" | "busy" | "offline";
  description: string;
  avatar: string;
  capabilities: string[];
  memoryPath: string;
  tasks: Task[];
}

interface AgentStats {
  totalAgents: number;
  activeAgents: number;
  totalTasks: number;
  inProgressTasks: number;
  completedTasks: number;
}

export default function AgentMissionsPage() {
  const { t } = useI18n();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [stats, setStats] = useState<AgentStats>({
    totalAgents: 0,
    activeAgents: 0,
    totalTasks: 0,
    inProgressTasks: 0,
    completedTasks: 0
  });
  const [showCompletedTasks, setShowCompletedTasks] = useState<Record<string, boolean>>({});
  const [isUpdating, setIsUpdating] = useState(false);
  const [showFullImageModal, setShowFullImageModal] = useState(false);
  const [selectedFullImage, setSelectedFullImage] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  // 獲取Agent頭像圖片路徑
  const getAgentAvatarImage = (agentId: string) => {
    const avatarMap: Record<string, string> = {
      'chuwun': '/avatars/chuwun-avatar.jpg',
      'chulyun': '/avatars/chulyun-avatar.jpg',
      'fonggat': '/avatars/fonggat-avatar.jpg',
      'gamdb': '/avatars/gamdb-avatar.jpg',
      'zhudaili': '/avatars/zhudaili-avatar.jpg',
      'main': '/avatars/main-avatar.jpg'
    };

    return avatarMap[agentId] || '/avatars/default-avatar.jpg';
  };

  // 獲取Agent影片路徑
  const getAgentVideo = (agentId: string) => {
    const videoMap: Record<string, string> = {
      'chuwun': '/videos/chuwun-video.mp4',
      'chulyun': '/videos/chulyun-video.mp4',
      'fonggat': '/videos/fonggat-video.mp4',
      'gamdb': '/videos/gamdb-video.mp4',
      'main': '/videos/main-video.mp4'
    };

    return videoMap[agentId] || '/videos/default-video.mp4';
  };

  // 獲取Agent全身圖路徑
  const getAgentFullImage = (agentId: string) => {
    const fullImageMap: Record<string, string> = {
      'chuwun': '/avatars/chuwun-avatar.jpg',
      'chulyun': '/avatars/chulyun-avatar.jpg',
      'fonggat': '/avatars/fonggat-avatar.jpg',
      'gamdb': '/avatars/gamdb-avatar.jpg',
      'main': '/avatars/main-avatar.jpg'
    };

    return fullImageMap[agentId] || '/avatars/default-avatar.jpg';
  };

  // 處理頭像點擊事件 - 只顯示影片
  const handleAvatarClick = (agentId: string) => {
    const video = getAgentVideo(agentId);

    setSelectedVideo(video);
    setShowFullImageModal(true);
  };

  // 關閉彈窗
  const closeFullImageModal = () => {
    setShowFullImageModal(false);
    setSelectedFullImage(null);
    setSelectedVideo(null);
  };

  // 獲取Agent任務數據
  const fetchAgentMissions = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/agent-missions");
      const data = await response.json();

      if (data.success) {
        setAgents(data.agents);
        setStats(data.stats);
        setLastUpdated(data.lastUpdated);

        // 默認選中第一個Agent
        if (data.agents.length > 0 && !selectedAgent) {
          setSelectedAgent(data.agents[0]);
          if (data.agents[0].tasks.length > 0) {
            setSelectedTask(data.agents[0].tasks[0]);
          }
        }
      }
    } catch (error) {
      console.error("獲取Agent任務數據失敗:", error);
    } finally {
      setLoading(false);
    }
  };

  // 從記憶文件讀取並更新任務進度
  const updateFromMemoryFiles = async () => {
    try {
      console.log("開始從記憶文件讀取最新進度...");

      // 調用專門的記憶刷新API
      const response = await fetch("/api/agent-missions/refresh-memory");
      const data = await response.json();

      if (data.success) {
        console.log(`從${data.memoryData?.filesRead || 0}個記憶文件讀取到${data.stats.totalTasks}個任務`);

        // 更新Agent數據
        setAgents(data.agents);
        setStats(data.stats);
        setLastUpdated(data.lastUpdated);

        // 如果當前選中的Agent有更新，也更新選中的任務
        if (selectedAgent) {
          const updatedAgent = data.agents.find((a: any) => a.id === selectedAgent.id);
          if (updatedAgent) {
            setSelectedAgent(updatedAgent);

            // 如果當前選中的任務還在，更新它
            if (selectedTask && updatedAgent.tasks.length > 0) {
              const updatedTask = updatedAgent.tasks.find((t: any) => t.id === selectedTask.id);
              if (updatedTask) {
                setSelectedTask(updatedTask);
              } else {
                // 如果原任務不存在了，選中第一個任務
                setSelectedTask(updatedAgent.tasks[0]);
              }
            }
          }
        }

        // 構建詳細的成功消息
        let successMessage = `✅ 已從${data.memoryData?.filesRead || 0}個記憶文件更新${data.stats.totalTasks}個任務`;

        if (data.memoryData?.progressUpdates && Object.keys(data.memoryData.progressUpdates).length > 0) {
          const progressUpdates = Object.entries(data.memoryData.progressUpdates)
            .map(([taskId, progress]) => {
              const taskName = taskId.includes('consumables') ? '消耗品追蹤' :
                             taskId.includes('employee') ? '員工培訓' :
                             taskId.includes('lark') ? 'Lark文檔' :
                             taskId.includes('wealth') ? '財富管理' :
                             taskId.includes('emotional') ? '情感陪伴' :
                             taskId.includes('mushroom') ? '蘑菇知識庫' : '任務';
              return `${taskName}: ${progress}%`;
            })
            .join(', ');
          successMessage += `\n📊 進度更新: ${progressUpdates}`;
        }

        if (data.memoryData?.latestNotes && data.memoryData.latestNotes.length > 0) {
          const latestNote = data.memoryData.latestNotes[0];
          if (latestNote.length > 0) {
            successMessage += `\n📝 最新記錄: ${latestNote.substring(0, 50)}...`;
          }
        }

        return {
          success: true,
          message: successMessage,
          details: data
        };
      } else {
        return {
          success: false,
          message: `從記憶文件讀取數據失敗: ${data.message || '未知錯誤'}`
        };
      }
    } catch (error) {
      console.error("從記憶文件更新失敗:", error);
      return {
        success: false,
        message: `更新過程中發生錯誤: ${error instanceof Error ? error.message : '未知錯誤'}`
      };
    }
  };

  // 手動更新數據 - 從記憶文件讀取並更新
  const handleManualUpdate = async () => {
    setIsUpdating(true);

    try {
      // 先嘗試從記憶文件讀取最新進度
      const memoryUpdate = await updateFromMemoryFiles();

      if (memoryUpdate.success) {
        // 如果記憶文件更新成功，顯示詳細的成功消息
        alert(memoryUpdate.message);

        // 在控制台顯示更多細節
        if (memoryUpdate.details?.memoryData) {
          console.log("記憶文件讀取詳情:", memoryUpdate.details.memoryData);
        }
      } else {
        // 如果記憶文件更新失敗，使用常規更新
        console.log("記憶文件更新失敗，使用常規更新:", memoryUpdate.message);
        await fetchAgentMissions();
        alert("🔄 已更新任務數據（使用常規數據源）");
      }
    } catch (error) {
      console.error("手動更新失敗:", error);
      alert("❌ 更新失敗，請檢查網絡連接");
    } finally {
      setIsUpdating(false);
    }
  };

  // 切換顯示已完成任務
  const toggleCompletedTasks = (agentId: string) => {
    setShowCompletedTasks(prev => ({
      ...prev,
      [agentId]: !prev[agentId]
    }));
  };

  // 初始化加載
  useEffect(() => {
    fetchAgentMissions();
  }, []);

  // 格式化時間
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("zh-HK", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // 獲取狀態顏色
  const getStatusColor = (status: string) => {
    switch (status) {
      case "in_progress": return "bg-blue-100 text-blue-800";
      case "completed": return "bg-green-100 text-green-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // 獲取優先級顏色
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // 獲取Agent狀態顏色
  const getAgentStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "busy": return "bg-yellow-100 text-yellow-800";
      case "idle": return "bg-blue-100 text-blue-800";
      case "offline": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // 獲取Agent類型顏色
  const getAgentTypeColor = (type: string) => {
    switch (type) {
      case "system": return "bg-purple-100 text-purple-800";
      case "wealth": return "bg-yellow-100 text-yellow-800";
      case "emotional": return "bg-pink-100 text-pink-800";
      case "romantic": return "bg-red-100 text-red-800";
      case "cute": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // 處理Agent卡片點擊
  const handleAgentClick = (agent: Agent) => {
    setSelectedAgent(agent);
    if (agent.tasks.length > 0) {
      setSelectedTask(agent.tasks[0]);
    } else {
      setSelectedTask(null);
    }
  };

  // 處理任務點擊
  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
  };

  // 過濾任務（分離進行中和已完成）
  const getFilteredTasks = (agentTasks: Task[]) => {
    const inProgress = agentTasks.filter(task => task.status !== "completed");
    const completed = agentTasks.filter(task => task.status === "completed");
    return { inProgress, completed };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">正在加載Agent任務數據...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-0 sm:p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* 手機版頂部導航欄 */}
        <div className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 py-3 mb-6 sm:mb-8 sm:static sm:bg-transparent sm:border-0 sm:px-0 sm:py-0">
          <div className="flex items-center justify-between sm:flex-col sm:items-start sm:justify-start">
            <div className="sm:w-full">
              <h1 className="text-xl font-bold text-gray-900 sm:text-2xl md:text-3xl">Agent任務中心</h1>
              <p className="text-gray-600 text-xs mt-1 sm:text-sm sm:mt-2">管理您的Sub Agents任務和進度</p>
            </div>
            <button
              onClick={handleManualUpdate}
              className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors flex items-center sm:px-4 sm:py-2 sm:text-base sm:mt-4"
            >
              <svg className="w-4 h-4 mr-1 sm:w-5 sm:h-5 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              更新
            </button>
          </div>

          {/* 統計卡片 - 手機水平滾動 */}
          <div className="mb-6">
            <div className="overflow-x-auto pb-2 sm:overflow-visible sm:pb-0">
              <div className="flex space-x-3 min-w-max sm:grid sm:grid-cols-2 md:grid-cols-5 sm:gap-3 sm:space-x-0 sm:min-w-0">
                <div className="flex-shrink-0 w-32 bg-white rounded-xl shadow p-3 sm:w-auto sm:flex-shrink">
                  <div className="text-xs text-gray-500 sm:text-sm">總Agent數</div>
                  <div className="text-lg font-bold text-gray-900 sm:text-xl md:text-2xl">{stats.totalAgents}</div>
                </div>
                <div className="flex-shrink-0 w-32 bg-white rounded-xl shadow p-3 sm:w-auto sm:flex-shrink">
                  <div className="text-xs text-gray-500 sm:text-sm">活躍Agent</div>
                  <div className="text-lg font-bold text-green-600 sm:text-xl md:text-2xl">{stats.activeAgents}</div>
                </div>
                <div className="flex-shrink-0 w-32 bg-white rounded-xl shadow p-3 sm:w-auto sm:flex-shrink">
                  <div className="text-xs text-gray-500 sm:text-sm">總任務數</div>
                  <div className="text-lg font-bold text-gray-900 sm:text-xl md:text-2xl">{stats.totalTasks}</div>
                </div>
                <div className="flex-shrink-0 w-32 bg-white rounded-xl shadow p-3 sm:w-auto sm:flex-shrink">
                  <div className="text-xs text-gray-500 sm:text-sm">進行中</div>
                  <div className="text-lg font-bold text-blue-600 sm:text-xl md:text-2xl">{stats.inProgressTasks}</div>
                </div>
                <div className="flex-shrink-0 w-32 bg-white rounded-xl shadow p-3 sm:w-auto sm:flex-shrink">
                  <div className="text-xs text-gray-500 sm:text-sm">已完成</div>
                  <div className="text-lg font-bold text-green-600 sm:text-xl md:text-2xl">{stats.completedTasks}</div>
                </div>
              </div>
            </div>
          </div>

          {lastUpdated && (
            <div className="text-sm text-gray-500">
              最後更新: {formatTime(lastUpdated)}
            </div>
          )}
        </div>

        {/* 主內容區域 */}
        <div className="flex flex-col lg:grid lg:grid-cols-3 gap-4 sm:gap-6">
          {/* 左側：Agent卡片列表 - 手機觸摸優化 */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <div className="bg-white rounded-xl shadow p-4 sm:p-4">
              <h2 className="text-lg font-bold text-black mb-4 sm:text-xl sm:mb-4">Sub Agents</h2>
              <div className="space-y-3 sm:space-y-4">
                {agents.map(agent => (
                  <div
                    key={agent.id}
                    onClick={() => handleAgentClick(agent)}
                    className={`p-4 rounded-xl cursor-pointer transition-all active:scale-[0.98] ${
                      selectedAgent?.id === agent.id 
                        ? "bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-300 shadow-md" 
                        : "bg-white hover:bg-gray-50 border border-gray-100 hover:border-gray-200"
                    }`}
                  >
                    <div className="flex items-center">
                      <div className="relative mr-3">
                        <img 
                          src={getAgentAvatarImage(agent.id)}
                          alt={agent.displayName}
                          className="w-12 h-12 rounded-full object-cover border-2 border-white shadow cursor-pointer active:scale-95 transition-transform"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAvatarClick(agent.id);
                          }}
                        />
                        <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                          agent.status === "active" ? "bg-green-500" : "bg-gray-400"
                        }`}></div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-gray-900 text-base truncate pr-2">{agent.displayName}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAgentStatusColor(agent.status)} whitespace-nowrap flex-shrink-0`}>
                            {agent.status === "active" ? "活躍" : 
                             agent.status === "busy" ? "忙碌" :
                             agent.status === "idle" ? "空閒" : "離線"}
                          </span>
                        </div>
                        <p className="text-sm text-black mt-1">{agent.description}</p>
                        <div className="flex flex-wrap gap-1 mt-1 sm:mt-2">
                          <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-xs ${getAgentTypeColor(agent.type)} whitespace-nowrap`}>
                            {agent.type === "system" ? "系統" :
                             agent.type === "wealth" ? "財富" :
                             agent.type === "emotional" ? "情感" :
                             agent.type === "romantic" ? "浪漫" : "可愛"}
                          </span>
                          {agent.capabilities.slice(0, 2).map((cap, index) => (
                            <span key={index} className="px-1.5 py-0.5 sm:px-2 sm:py-1 bg-gray-200 rounded-full text-xs text-gray-700 truncate max-w-[70px] sm:max-w-none">
                              {cap}
                            </span>
                          ))}
                          {agent.capabilities.length > 2 && (
                            <span className="px-1.5 py-0.5 sm:px-2 sm:py-1 bg-gray-200 rounded-full text-xs text-gray-700">
                              +{agent.capabilities.length - 2}
                            </span>
                          )}
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-sm text-gray-500">
                            {agent.tasks.length} 個任務
                          </span>
                          <span className="text-sm font-medium">
                            {agent.tasks.filter(t => t.status === "completed").length} 完成
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 右側：任務詳情和角色圖 */}
          <div className="lg:col-span-2">
            {selectedAgent ? (
              <div className="bg-white rounded-xl shadow overflow-hidden">
                {/* Agent頭部信息 */}
                <div className="p-6 border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-4">
                        <img
                          src={getAgentAvatarImage(selectedAgent.id)}
                          alt={selectedAgent.displayName}
                          className="w-16 h-16 rounded-full object-cover border-2 border-gray-200 cursor-pointer hover:opacity-90 transition-opacity"
                          onClick={() => handleAvatarClick(selectedAgent.id)}
                        />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-black">{selectedAgent.displayName}</h2>
                        <p className="text-black">{selectedAgent.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${getAgentStatusColor(selectedAgent.status)}`}>
                        {selectedAgent.status === "active" ? "🟢 活躍" :
                         selectedAgent.status === "busy" ? "🟡 忙碌" :
                         selectedAgent.status === "idle" ? "🔵 空閒" : "⚫ 離線"}
                      </div>
                      <div className="mt-2 text-sm text-black">
                        記憶路徑: {selectedAgent.memoryPath}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 任務詳情區域 */}
                <div className="grid grid-cols-1 lg:grid-cols-2">
                  {/* 左側：任務詳情 */}
                  <div className="p-6 border-r">
                    <h3 className="text-xl font-bold text-black mb-4">任務詳情</h3>

                    {selectedTask ? (
                      <div className="space-y-4">
                        {/* 任務基本信息 */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-lg font-bold text-black">{selectedTask.title}</h4>
                            <div className="flex gap-2">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedTask.status)}`}>
                                {selectedTask.status === "in_progress" ? "進行中" :
                                 selectedTask.status === "completed" ? "已完成" : "待處理"}
                              </span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(selectedTask.priority)}`}>
                                {selectedTask.priority === "urgent" ? "緊急" :
                                 selectedTask.priority === "high" ? "高" :
                                 selectedTask.priority === "medium" ? "中" : "低"}
                              </span>
                            </div>
                          </div>
                          <p className="!text-gray-900 mb-4">{selectedTask.description}</p>

                          {/* 進度條 */}
                          <div className="mb-4">
                            <div className="flex justify-between text-sm text-black mb-1">
                              <span>進度</span>
                              <span>{selectedTask.progress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${selectedTask.progress}%` }}
                              ></div>
                            </div>
                          </div>

                          {/* 時間信息 */}
                          <div className="grid grid-cols-2 gap-4 text-sm text-black">
                            <div>
                              <div className="font-medium text-black">創建時間</div>
                              <div className="text-black">{formatTime(selectedTask.createdAt)}</div>
                            </div>
                            <div>
                              <div className="font-medium text-black">最後更新</div>
                              <div className="text-black">{formatTime(selectedTask.updatedAt)}</div>
                            </div>
                          </div>
                        </div>

                        {/* 子任務列表 */}
                        {selectedTask.subtasks && selectedTask.subtasks.length > 0 && (
                          <div className="mt-6">
                            <h5 className="font-bold text-gray-900 mb-3">子任務</h5>
                            <div className="space-y-2">
                              {selectedTask.subtasks.map(subtask => (
                                <div key={subtask.id} className="p-3 bg-gray-50 rounded-lg">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                      <div className={`w-2 h-2 rounded-full mr-3 ${
                                        subtask.status === "completed" ? "bg-green-500" :
                                        subtask.status === "in_progress" ? "bg-blue-500" : "bg-yellow-500"
                                      }`}></div>
                                      <span className="font-medium !text-gray-900">{subtask.title}</span>
                                    </div>
                                    <span className={`px-2 py-1 rounded-full text-xs ${
                                      subtask.status === "completed" ? "bg-green-100 text-green-800" :
                                      subtask.status === "in_progress" ? "bg-blue-100 text-blue-800" : "bg-yellow-100 text-yellow-800"
                                    }`}>
                                      {subtask.status === "completed" ? "完成" :
                                       subtask.status === "in_progress" ? "進行中" : "待處理"}
                                    </span>
                                  </div>
                                  {subtask.description && (
                                    <p className="text-sm text-gray-900 mt-2 ml-5">{subtask.description}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        選擇一個任務查看詳情
                      </div>
                    )}

                    {/* 任務列表 */}
                    <div className="mt-8">
                      <h4 className="font-bold text-gray-900 mb-2 sm:mb-3 text-lg sm:text-xl">所有任務</h4>
                      <div className="space-y-2 sm:space-y-3">
                        {/* 進行中任務 */}
                        {getFilteredTasks(selectedAgent.tasks).inProgress.map(task => (
                          <div
                            key={task.id}
                            onClick={() => handleTaskClick(task)}
                            className={`p-2 sm:p-3 rounded-lg cursor-pointer transition-colors ${
                              selectedTask?.id === task.id
                                ? "bg-blue-50 border border-blue-200"
                                : "bg-gray-50 hover:bg-gray-100"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <div className={`w-2 h-2 rounded-full mr-3 ${
                                  task.status === "in_progress" ? "bg-blue-500" : "bg-yellow-500"
                                }`}></div>
                                <span className="font-medium !text-gray-900">{task.title}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-1 rounded-full text-xs ${getPriorityColor(task.priority)}`}>
                                  {task.priority === "urgent" ? "緊急" :
                                   task.priority === "high" ? "高" :
                                   task.priority === "medium" ? "中" : "低"}
                                </span>
                                <span className="text-sm text-gray-900">{task.progress}%</span>
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* 已完成任務（可折疊） */}
                        {getFilteredTasks(selectedAgent.tasks).completed.length > 0 && (
                          <div className="mt-4">
                            <button
                              onClick={() => toggleCompletedTasks(selectedAgent.id)}
                              className="flex items-center text-gray-600 hover:text-gray-900 mb-2"
                            >
                              <svg
                                className={`w-4 h-4 mr-2 transition-transform ${
                                  showCompletedTasks[selectedAgent.id] ? "rotate-90" : ""
                                }`}
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                              </svg>
                              已完成任務 ({getFilteredTasks(selectedAgent.tasks).completed.length})
                            </button>

                            {showCompletedTasks[selectedAgent.id] && (
                              <div className="space-y-3 ml-6">
                                {getFilteredTasks(selectedAgent.tasks).completed.map(task => (
                                  <div
                                    key={task.id}
                                    onClick={() => handleTaskClick(task)}
                                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                                      selectedTask?.id === task.id
                                        ? "bg-green-50 border border-green-200"
                                        : "bg-gray-50 hover:bg-gray-100"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center">
                                        <div className="w-2 h-2 rounded-full bg-green-500 mr-3"></div>
                                        <span className="font-medium line-through text-gray-900">{task.title}</span>
                                      </div>
                                      <span className="text-sm text-green-600">已完成</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 右側：角色全身圖 - 手機版優化 */}
                  <div className="p-4 sm:p-6">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">角色展示</h3>
                    <div className="bg-gray-50 rounded-xl p-3 sm:p-4 flex flex-col items-center justify-center h-full">
                      <div className="mb-4 sm:mb-6">
                        <img
                          src={getAgentFullImage(selectedAgent.id)}
                          alt={`${selectedAgent.displayName}全身圖`}
                          className="w-32 h-48 sm:w-48 sm:h-72 object-cover rounded-xl shadow-lg border-2 sm:border-4 border-white"
                        />
                      </div>
                      <div className="text-center">
                        <h4 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">{selectedAgent.displayName}</h4>
                        <div className="inline-block px-3 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full mb-3 sm:mb-4 text-sm sm:text-base">
                          {selectedAgent.type === "system" ? "系統Agent" :
                           selectedAgent.type === "wealth" ? "財富Agent" :
                           selectedAgent.type === "emotional" ? "情感Agent" :
                           selectedAgent.type === "romantic" ? "浪漫Agent" : "可愛Agent"}
                        </div>

                        {/* 能力標籤 - 手機版優化 */}
                        <div className="mb-4 sm:mb-6">
                          <h5 className="font-bold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">核心能力</h5>
                          <div className="flex flex-wrap gap-1 sm:gap-2 justify-center">
                            {selectedAgent.capabilities.map((cap, index) => (
                              <span key={index} className="px-2 py-0.5 sm:px-3 sm:py-1 bg-white border border-gray-200 rounded-full text-xs sm:text-sm truncate max-w-[100px] sm:max-w-none">
                                {cap}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* 任務統計 - 手機版優化 */}
                        <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                          <div className="bg-white p-2 sm:p-3 rounded-lg text-center">
                            <div className="text-xl sm:text-2xl font-bold text-blue-600">
                              {selectedAgent.tasks.filter(t => t.status === "in_progress").length}
                            </div>
                            <div className="text-xs sm:text-sm text-gray-900">進行中</div>
                          </div>
                          <div className="bg-white p-2 sm:p-3 rounded-lg text-center">
                            <div className="text-xl sm:text-2xl font-bold text-green-600">
                              {selectedAgent.tasks.filter(t => t.status === "completed").length}
                            </div>
                            <div className="text-xs sm:text-sm text-gray-900">已完成</div>
                          </div>
                        </div>

                        {/* 狀態信息 */}
                        <div className="text-sm text-gray-900 space-y-2">
                          <div className="flex justify-between">
                            <span>狀態:</span>
                            <span className="font-medium">
                              {selectedAgent.status === "active" ? "🟢 正常運行" :
                               selectedAgent.status === "busy" ? "🟡 忙碌中" :
                               selectedAgent.status === "idle" ? "🔵 待機中" : "⚫ 離線"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>任務總數:</span>
                            <span className="font-medium">{selectedAgent.tasks.length}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>平均進度:</span>
                            <span className="font-medium">
                              {selectedAgent.tasks.length > 0
                                ? Math.round(selectedAgent.tasks.reduce((sum, t) => sum + t.progress, 0) / selectedAgent.tasks.length)
                                : 0}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow p-8 text-center">
                <div className="text-4xl mb-4">🤖</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">選擇一個Agent</h3>
                <p className="text-gray-600">點擊左側的Agent卡片查看任務詳情</p>
              </div>
            )}
          </div>
        </div>

        {/* 頁腳說明 */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Agent任務中心整合了任務管理和學園數據部功能，顯示真實Sub Agents的任務進度</p>
          <p className="mt-1">數據來源: OpenClaw Sub Agents記憶文件 • 最後更新: {lastUpdated ? formatTime(lastUpdated) : "正在加載..."}</p>
        </div>

        {/* 手機版優化影片彈窗 */}
        {showFullImageModal && selectedVideo && (
          <div
            className="fixed inset-0 z-50 bg-black flex items-center justify-center p-0 sm:p-4"
            onClick={closeFullImageModal}
          >
            <video
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-contain sm:max-w-full sm:max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <source src={selectedVideo} type="video/mp4" />
              您的瀏覽器不支持影片播放。
            </video>

            <button
              onClick={closeFullImageModal}
              className="absolute top-2 right-2 sm:top-4 sm:right-4 w-8 h-8 sm:w-10 sm:h-10 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70 text-lg sm:text-xl"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    </div>
  );
}