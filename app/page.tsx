import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Agent任務中心</h1>
          <p className="text-gray-600">管理您的Sub Agents任務和進度</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
            <span className="text-3xl">🤖</span>
          </div>
          
          <h2 className="text-xl font-bold text-gray-900 mb-2">歡迎使用</h2>
          <p className="text-gray-600 mb-6">
            這是一個現代化的Agent任務管理系統，支持手機和桌面訪問。
          </p>
          
          <Link
            href="/agent-missions"
            className="inline-block w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg"
          >
            進入Agent任務中心
          </Link>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-xl shadow p-4">
            <div className="text-2xl font-bold text-blue-600">5</div>
            <div className="text-sm text-gray-500">Agents</div>
          </div>
          <div className="bg-white rounded-xl shadow p-4">
            <div className="text-2xl font-bold text-green-600">12</div>
            <div className="text-sm text-gray-500">任務</div>
          </div>
        </div>
        
        <div className="mt-8 text-sm text-gray-500">
          <p>點擊上方按鈕開始管理您的Agent任務</p>
        </div>
      </div>
    </div>
  );
}