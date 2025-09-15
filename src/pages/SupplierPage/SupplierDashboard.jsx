import { useState, useEffect } from 'react'
import { 
  ShoppingCart, 
  TrendingUp, 
  Calendar,
  DollarSign,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react'

const SupplierDashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    availablePOs: 8,
    submittedQuotes: 3,
    wonOrders: 15,
    totalRevenue: 85000,
    invitedPOs: [
      { 
        id: 'PO-001', 
        buyer: 'TechCorp Inc', 
        title: 'Office Supplies Package', 
        budget: '$5,000', 
        deadline: '2024-01-20',
        status: 'Open'
      },
      { 
        id: 'PO-004', 
        buyer: 'Manufacturing Co', 
        title: 'Industrial Equipment', 
        budget: '$15,000', 
        deadline: '2024-01-25',
        status: 'Open'
      },
      { 
        id: 'PO-007', 
        buyer: 'Retail Solutions', 
        title: 'Software Licenses', 
        budget: '$8,500', 
        deadline: '2024-01-22',
        status: 'Quoted'
      }
    ],
    recentActivity: [
      { id: 1, type: 'quote_submitted', message: 'Submitted quote for PO #PO-001', time: '1 hour ago' },
      { id: 2, type: 'po_received', message: 'Received new PO invitation from TechCorp Inc', time: '3 hours ago' },
      { id: 3, type: 'quote_accepted', message: 'Quote accepted for PO #PO-005', time: '1 day ago' },
      { id: 4, type: 'order_delivered', message: 'Delivered order #ORD-003', time: '2 days ago' }
    ]
  })

  const quickActions = [
    {
      id: 'view_invitations',
      title: 'View PO Invitations',
      description: 'Browse available purchase orders to bid on',
      icon: ShoppingCart,
      color: 'bg-blue-500',
      path: '/supplier/view-invitations'
    },
    {
      id: 'submit_quotes',
      title: 'My Quotes',
      description: 'View and manage submitted quotes',
      icon: FileText,
      color: 'bg-green-500',
      path: '/supplier/quotes'
    },
    {
      id: 'track_orders',
      title: 'Track Orders',
      description: 'Monitor order fulfillment and delivery status',
      icon: TrendingUp,
      color: 'bg-purple-500',
      path: '/supplier/orders'
    },
    {
      id: 'profile',
      title: 'Company Profile',
      description: 'Update your company and service information',
      icon: FileText,
      color: 'bg-orange-500',
      path: '/supplier/profile'
    }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'Open':
        return 'bg-green-100 text-green-800'
      case 'Quoted':
        return 'bg-blue-100 text-blue-800'
      case 'Closed':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Open':
        return <Clock className="w-4 h-4" />
      case 'Quoted':
        return <CheckCircle className="w-4 h-4" />
      case 'Closed':
        return <AlertCircle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  return (
    <>
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Supplier Dashboard</h1>
        <p className="text-gray-600">
          View opportunities and manage your quotes and orders.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Available POs</p>
              <p className="text-3xl font-bold text-gray-900">{dashboardData.availablePOs}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <ShoppingCart className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Submitted Quotes</p>
              <p className="text-3xl font-bold text-gray-900">{dashboardData.submittedQuotes}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Won Orders</p>
              <p className="text-3xl font-bold text-gray-900">{dashboardData.wonOrders}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900">
                ${dashboardData.totalRevenue.toLocaleString()}
              </p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <DollarSign className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="xl:col-span-2">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {quickActions.map((action) => {
              const IconComponent = action.icon
              return (
                <div
                  key={action.id}
                  className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex items-start space-x-4">
                    <div className={`${action.color} p-3 rounded-lg flex-shrink-0`}>
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">{action.title}</h3>
                      <p className="text-sm text-gray-600">{action.description}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Invited Purchase Orders */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent PO Invitations</h2>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Available Opportunities</h3>
              </div>
              <div className="divide-y divide-gray-200">
                {dashboardData.invitedPOs.map((po) => (
                  <div key={po.id} className="px-6 py-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="bg-blue-100 p-2 rounded-lg">
                          <ShoppingCart className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{po.id}</p>
                          <p className="text-sm text-gray-600">{po.buyer}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(po.status)}`}>
                          {getStatusIcon(po.status)}
                          <span>{po.status}</span>
                        </span>
                      </div>
                    </div>
                    <div className="ml-11">
                      <h4 className="font-medium text-gray-900 mb-2">{po.title}</h4>
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>Budget: <span className="font-medium text-gray-900">{po.budget}</span></span>
                        <span>Deadline: <span className="font-medium text-gray-900">{po.deadline}</span></span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                <button className="text-blue-600 text-sm font-medium hover:text-blue-700">
                  View all invitations →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h2>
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
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-sm">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default SupplierDashboard