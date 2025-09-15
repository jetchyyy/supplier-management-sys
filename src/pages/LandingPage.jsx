import { useState, useEffect } from 'react'
import { 
  Plus, 
  FileText, 
  Users, 
  TrendingUp, 
  Search,
  Truck,
  Calendar,
  DollarSign
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const LandingPage = () => {
  const { currentUser, userRole } = useAuth()
  
  const [dashboardData, setDashboardData] = useState({
    totalPOs: 0,
    activeQuotes: 0,
    completedOrders: 0,
    totalValue: 0,
    recentActivity: []
  })

  useEffect(() => {
    loadDashboardData()
  }, [userRole])

  const loadDashboardData = () => {
    if (userRole === 'buyer') {
      setDashboardData({
        totalPOs: 12,
        activeQuotes: 5,
        completedOrders: 8,
        totalValue: 125000,
        recentActivity: [
          { id: 1, type: 'po_created', message: 'Created PO #PO-001 for Office Supplies', time: '2 hours ago' },
          { id: 2, type: 'quote_received', message: 'Received quote from ABC Suppliers', time: '4 hours ago' },
          { id: 3, type: 'po_completed', message: 'Completed PO #PO-002', time: '1 day ago' }
        ]
      })
    } else if (userRole === 'supplier') {
      setDashboardData({
        totalPOs: 8,
        activeQuotes: 3,
        completedOrders: 15,
        totalValue: 85000,
        recentActivity: [
          { id: 1, type: 'quote_submitted', message: 'Submitted quote for PO #PO-001', time: '1 hour ago' },
          { id: 2, type: 'po_received', message: 'Received new PO invitation', time: '3 hours ago' },
          { id: 3, type: 'order_delivered', message: 'Delivered order #ORD-003', time: '2 days ago' }
        ]
      })
    }
  }

  const getBuyerActions = () => [
    {
      id: 'create_po',
      title: 'Create Purchase Order',
      description: 'Create a new purchase order and invite suppliers',
      icon: Plus,
      color: 'bg-blue-500',
      action: () => console.log('Navigate to Create PO')
    },
    {
      id: 'manage_pos',
      title: 'Manage Purchase Orders', 
      description: 'View and manage your existing purchase orders',
      icon: FileText,
      color: 'bg-green-500',
      action: () => console.log('Navigate to View POs')
    },
    {
      id: 'invite_suppliers',
      title: 'Invite Suppliers',
      description: 'Invite new suppliers to your network',
      icon: Users,
      color: 'bg-purple-500',
      action: () => console.log('Navigate to Manage Suppliers')
    },
    {
      id: 'view_quotes',
      title: 'View Quotes',
      description: 'Review and compare supplier quotes',
      icon: TrendingUp,
      color: 'bg-orange-500',
      action: () => console.log('Navigate to Quotes')
    }
  ]

  const getSupplierActions = () => [
    {
      id: 'view_pos',
      title: 'View Purchase Orders',
      description: 'Browse available purchase orders to bid on',
      icon: Search,
      color: 'bg-blue-500',
      action: () => console.log('Navigate to View Invitations')
    },
    {
      id: 'submit_quotes',
      title: 'Submit Quotes',
      description: 'Submit competitive quotes for purchase orders',
      icon: FileText,
      color: 'bg-green-500',
      action: () => console.log('Navigate to Submit Quotes')
    },
    {
      id: 'manage_catalog',
      title: 'Manage Catalog',
      description: 'Update your product and service catalog',
      icon: TrendingUp,
      color: 'bg-purple-500',
      action: () => console.log('Navigate to Catalog')
    },
    {
      id: 'track_orders',
      title: 'Track Orders',
      description: 'Monitor order fulfillment and delivery status',
      icon: Truck,
      color: 'bg-orange-500',
      action: () => console.log('Navigate to Orders')
    }
  ]

  const quickActions = userRole === 'buyer' ? getBuyerActions() : getSupplierActions()

  return (
    <>
      {/* Welcome Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back, {currentUser?.displayName?.split(' ')[0] || 'User'}!
        </h2>
        <p className="text-gray-600">
          {userRole === 'buyer' 
            ? 'Manage your procurement processes and supplier relationships.'
            : 'View opportunities and manage your quotes and orders.'
          }
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {userRole === 'buyer' ? 'Total POs' : 'Available POs'}
              </p>
              <p className="text-3xl font-bold text-gray-900">{dashboardData.totalPOs}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Active Quotes</p>
              <p className="text-3xl font-bold text-gray-900">{dashboardData.activeQuotes}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Completed Orders</p>
              <p className="text-3xl font-bold text-gray-900">{dashboardData.completedOrders}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Value</p>
              <p className="text-3xl font-bold text-gray-900">
                ${dashboardData.totalValue.toLocaleString()}
              </p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <DollarSign className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickActions.map((action) => {
              const IconComponent = action.icon
              return (
                <button
                  key={action.id}
                  onClick={action.action}
                  className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-left hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start space-x-4">
                    <div className={`${action.color} p-3 rounded-lg flex-shrink-0`}>
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">{action.title}</h4>
                      <p className="text-sm text-gray-600">{action.description}</p>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            {dashboardData.recentActivity.length > 0 ? (
              <div className="space-y-4">
                {dashboardData.recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm text-gray-900 mb-1">{activity.message}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 text-sm">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default LandingPage