import { 
  LayoutDashboard,
  Plus,
  Users,
  FileText,
  Eye,
  ShoppingCart,
  Package,
  Globe,
  Truck
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'

const Sidebar = () => {
  const { userRole } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

const buyerMenuItems = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    icon: LayoutDashboard,
    path: '/buyer/dashboard'
  },
  {
    id: 'add-items',
    title: 'Add Items',
    icon: Plus,
    path: '/buyer/add-items'
  },
  {
    id: 'my-items',
    title: 'My Items',
    icon: Package,
    path: '/buyer/my-items'
  },
  {
    id: 'manage-suppliers',
    title: 'Manage Suppliers',
    icon: Users,
    path: '/buyer/manage-suppliers'
  },
  {
    id: 'create-po',
    title: 'Create Purchase Order',
    icon: FileText,
    path: '/buyer/create-po'
  },
  {
    id: 'view-po',
    title: 'View Purchase Orders',
    icon: Eye,
    path: '/buyer/view-po'
  },
]


  const supplierMenuItems = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: LayoutDashboard,
      path: '/supplier/dashboard'
    },
    {
      id: 'view-invitations',
      title: 'View Invited Purchase Orders',
      icon: ShoppingCart,
      path: '/supplier/view-invitations'
    },
    {
      id: 'view-public-po',
      title: 'View Public Purchase Orders',
      icon: Globe,
      path: '/supplier/view-public-po'
    }
  ]

  const menuItems = userRole === 'buyer' ? buyerMenuItems : supplierMenuItems

  const handleNavigation = (path) => {
    navigate(path)
  }

  const isActive = (path) => {
    return location.pathname === path
  }

  return (
    <aside className="w-64 bg-white shadow-sm border-r border-gray-200 h-screen fixed top-0 left-0 z-40">
      {/* Header Section with Logo and Title */}
      <div className="bg-white border-b border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 w-8 h-8 rounded-lg flex items-center justify-center">
            {userRole === 'buyer' ? (
              <ShoppingCart className="text-white w-5 h-5" />
            ) : (
              <Truck className="text-white w-5 h-5" />
            )}
          </div>
          <h1 className="text-lg font-bold text-gray-900">Supplier Management System</h1>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 w-6 h-6 rounded-lg flex items-center justify-center">
            {userRole === 'buyer' ? (
              <ShoppingCart className="text-white w-3 h-3" />
            ) : (
              <Package className="text-white w-3 h-3" />
            )}
          </div>
          <h2 className="text-sm font-semibold text-gray-700">
            {userRole === 'buyer' ? 'Buyer Portal' : 'Supplier Portal'}
          </h2>
        </div>
      </div>

      {/* Navigation Menu */}
      <div className="p-6 overflow-y-auto h-full">
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const IconComponent = item.icon
            const active = isActive(item.path)
            
            return (
              <button
                key={item.id}
                onClick={() => handleNavigation(item.path)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <IconComponent className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{item.title}</span>
              </button>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}

export default Sidebar