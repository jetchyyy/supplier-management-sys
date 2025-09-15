import { useState, useEffect } from 'react'
import { 
  FileText, 
  TrendingUp, 
  Calendar,
  DollarSign,
  Users,
  Plus,
  Eye,
  AlertCircle
} from 'lucide-react'

const BuyerDashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    totalPOs: 12,
    activeQuotes: 5,
    completedOrders: 8,
    totalValue: 125000,
    recentPOs: [
      { id: 'PO-001', supplier: 'ABC Suppliers', amount: '$5,000', status: 'Active', date: '2024-01-15' },
      { id: 'PO-002', supplier: 'XYZ Corp', amount: '$8,500', status: 'Completed', date: '2024-01-14' },
      { id: 'PO-003', supplier: 'Tech Solutions', amount: '$12,000', status: 'Pending', date: '2024-01-13' }
    ],
    recentActivity: [
      { id: 1, type: 'po_created', message: 'Created PO #PO-001 for Office Supplies', time: '2 hours ago' },
      { id: 2, type: 'quote_received', message: 'Received quote from ABC Suppliers', time: '4 hours ago' },
      { id: 3, type: 'po_completed', message: 'Completed PO #PO-002', time: '1 day ago' },
      { id: 4, type: 'supplier_invited', message: 'Invited new supplier: Tech Solutions', time: '2 days ago' }
    ]
  })

  const quickActions = [
    {
      id: 'create_po',
      title: 'Create Purchase Order',
      description: 'Create a new purchase order and invite suppliers',
      icon: Plus,
      color: 'bg-blue-500',
      path: '/buyer/create-po'
    },
    {
      id: 'manage_suppliers',
      title: 'Manage Suppliers',
      description: 'View and manage your supplier network',
      icon: Users,
      color: 'bg-green-500',
      path: '/buyer/manage-suppliers'
    },
    {
      id: 'view_quotes',
      title: 'View Quotes',
      description: 'Review and compare supplier quotes',
      icon: TrendingUp,
      color: 'bg-purple-500',
      path: '/buyer/view-quotes'
    },
    {
      id: 'view_pos',
      title: 'View Purchase Orders',
      description: 'Monitor all your purchase orders',
      icon: Eye,
      color: 'bg-orange-500',
      path: '/buyer/view-po'
    }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-blue-100 text-blue-800'
      case 'Completed':
        return 'bg-green-100 text-green-800'
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <>
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Buyer Dashboard</h1>
        <p className="text-gray-600">
          Manage your procurement processes and supplier relationships.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Purchase Orders</p>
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

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="xl:col-span-2">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

          {/* Recent Purchase Orders */}
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Purchase Orders</h2>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Latest POs</h3>
              </div>
              <div className="divide-y divide-gray-200">
                {dashboardData.recentPOs.map((po) => (
                  <div key={po.id} className="px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="bg-blue-100 p-2 rounded-lg">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{po.id}</p>
                        <p className="text-sm text-gray-600">{po.supplier}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-medium text-gray-900">{po.amount}</p>
                        <p className="text-sm text-gray-600">{po.date}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(po.status)}`}>
                        {po.status}
                      </span>
                    </div>
                  </div>
                ))}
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

export default BuyerDashboard