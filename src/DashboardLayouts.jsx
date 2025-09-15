// DashboardLayout.jsx
import Header from "./components/Header"
import Sidebar from "./components/Sidebar"
import { Outlet } from "react-router-dom"

const DashboardLayout = () => {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 flex flex-col ml-64">  {/* Added ml-64 */}
        {/* Header */}
        <Header />

        {/* Page content */}
        <main className="flex-1 overflow-auto pt-16">  {/* Added pt-16 */}
          <div className="p-6">  {/* Wrapped Outlet in div */}
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout