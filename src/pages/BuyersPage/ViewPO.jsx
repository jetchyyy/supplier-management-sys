import { useState, useEffect } from "react"
import { ref, get } from "firebase/database"
import { database } from "../../../backend/firebase"
import { useAuth } from "../../context/AuthContext"
import { 
  FileText, 
  Calendar, 
  Package, 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Eye,
  Lock,
  Globe,
  Filter,
  Search,
  BarChart3
} from "lucide-react"
import CompareQuotes from "./CompareQuotes"

const ViewPO = () => {
  const [purchaseOrders, setPurchaseOrders] = useState([])
  const [allUsers, setAllUsers] = useState({})
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [privacyFilter, setPrivacyFilter] = useState("all")
  const [showCompareQuotes, setShowCompareQuotes] = useState(false)
const [selectedPOForComparison, setSelectedPOForComparison] = useState(null)

  const { currentUser } = useAuth()

  // Fetch all users and purchase orders
  useEffect(() => {
    const fetchData = async () => {
      if (!currentUser) return

      try {
        setLoading(true)
        console.log("Fetching data for user:", currentUser.uid)

        // Fetch users
        const usersSnapshot = await get(ref(database, "users"))
        let usersData = {}
        if (usersSnapshot.exists()) {
          usersData = usersSnapshot.val()
          setAllUsers(usersData)
          console.log("Users fetched:", Object.keys(usersData).length)
        }

        // Fetch all purchase orders
        const poSnapshot = await get(ref(database, "purchaseOrders"))
        if (poSnapshot.exists()) {
          const allPOs = poSnapshot.val()
          console.log("All POs:", Object.keys(allPOs).length)
          
          // Filter POs created by current user
          const userPOs = Object.keys(allPOs)
            .filter(poId => {
              const po = allPOs[poId]
              console.log(`Checking PO ${poId}: createdBy=${po.createdBy}, currentUser=${currentUser.uid}`)
              return po.createdBy === currentUser.uid
            })
            .map(poId => ({
              id: poId,
              ...allPOs[poId]
            }))
            .sort((a, b) => b.createdAt - a.createdAt)

          console.log("User POs found:", userPOs.length)
          setPurchaseOrders(userPOs)
        } else {
          console.log("No purchase orders found in database")
          setPurchaseOrders([])
        }
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [currentUser])

  const hasQuotes = (po) => {
  return po.quotes && Object.keys(po.quotes).length > 0
}

const getQuoteCount = (po) => {
  return po.quotes ? Object.keys(po.quotes).length : 0
}


  // Filter purchase orders based on search and filters
  const filteredPOs = purchaseOrders.filter((po) => {
    const matchesSearch = po.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         po.description.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || po.status === statusFilter
    
    const matchesPrivacy = privacyFilter === "all" || po.privacyStatus === privacyFilter
    
    return matchesSearch && matchesStatus && matchesPrivacy
  })

  // Get status badge styling
  const getStatusBadge = (status) => {
    const statusStyles = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      active: "bg-blue-100 text-blue-800 border-blue-200",
      completed: "bg-green-100 text-green-800 border-green-200",
      cancelled: "bg-red-100 text-red-800 border-red-200"
    }
    
    const statusIcons = {
      pending: <Clock className="w-3 h-3 mr-1" />,
      active: <Eye className="w-3 h-3 mr-1" />,
      completed: <CheckCircle className="w-3 h-3 mr-1" />,
      cancelled: <XCircle className="w-3 h-3 mr-1" />
    }
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${statusStyles[status] || statusStyles.pending}`}>
        {statusIcons[status]}
        {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Pending'}
      </span>
    )
  }

  // Format date
  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  // Get supplier name by ID
  const getSupplierName = (supplierId) => {
    if (allUsers[supplierId]) {
      return allUsers[supplierId].displayName || allUsers[supplierId].name || 'Unknown User'
    }
    return 'Loading...'
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center mb-2">
          <FileText className="w-6 h-6 mr-2 text-blue-600" />
          My Purchase Orders
        </h1>
        <p className="text-gray-600">
          Manage and track all your purchase orders in one place
        </p>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search POs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          {/* Privacy Filter */}
          <select
            value={privacyFilter}
            onChange={(e) => setPrivacyFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Privacy</option>
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>

          {/* Results Count */}
          <div className="flex items-center text-sm text-gray-500">
            <Filter className="w-4 h-4 mr-1" />
            {filteredPOs.length} of {purchaseOrders.length} POs
          </div>
        </div>
      </div>

      {/* Purchase Orders List */}
      {filteredPOs.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Purchase Orders Found</h3>
          <p className="text-gray-500 mb-4">
            {searchTerm || statusFilter !== "all" || privacyFilter !== "all"
              ? "Try adjusting your filters or search terms."
              : "You haven't created any purchase orders yet."}
          </p>
          {!searchTerm && statusFilter === "all" && privacyFilter === "all" && (
            <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <FileText className="w-4 h-4 mr-2" />
              Create Your First PO
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPOs.map((po) => (
            <div key={po.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              {/* PO Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{po.title}</h3>
                    {getStatusBadge(po.status)}
                    <div className="flex items-center text-sm text-gray-500">
                      {po.privacyStatus === 'private' ? (
                        <>
                          <Lock className="w-3 h-3 mr-1" />
                          Private
                        </>
                      ) : (
                        <>
                          <Globe className="w-3 h-3 mr-1" />
                          Public
                        </>
                      )}
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm">{po.description}</p>
                </div>
                
                <div className="text-right text-sm text-gray-500">
                  <p>Created: {formatDate(po.createdAt)}</p>
                  <p className="text-xs">ID: {po.id.slice(-8)}</p>
                </div>
              </div>

              {/* PO Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {/* Dates */}
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="w-4 h-4 mr-2 text-blue-500" />
                  <div>
                    <p className="font-medium">Order Date</p>
                    <p>{new Date(po.date).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="w-4 h-4 mr-2 text-green-500" />
                  <div>
                    <p className="font-medium">Expected Delivery</p>
                    <p>{new Date(po.expectedDelivery).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="flex items-center text-sm text-gray-600">
                  <Package className="w-4 h-4 mr-2 text-purple-500" />
                  <div>
                    <p className="font-medium">Items</p>
                    <p>{po.items?.length || 0} item(s)</p>
                  </div>
                </div>
              </div>

              {/* Items Preview */}
              {po.items && po.items.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <Package className="w-4 h-4 mr-1" />
                    Items Requested
                  </h4>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="space-y-1">
                      {po.items.slice(0, 3).map((item, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span className="text-gray-700">{item.itemName}</span>
                          <span className="text-gray-500">Qty: {item.quantity}</span>
                        </div>
                      ))}
                      {po.items.length > 3 && (
                        <div className="text-xs text-gray-500 text-center pt-1">
                          +{po.items.length - 3} more items
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Invited Suppliers */}
              {po.invitedSuppliers && po.invitedSuppliers.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    Invited Suppliers ({po.invitedSuppliers.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {po.invitedSuppliers.slice(0, 5).map((supplierId, index) => (
                      <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                        {getSupplierName(supplierId)}
                      </span>
                    ))}
                    {po.invitedSuppliers.length > 5 && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-600">
                        +{po.invitedSuppliers.length - 5} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center space-x-4">
                  <button className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                    <Eye className="w-4 h-4 mr-1" />
                    View Details
                  </button>
                  {hasQuotes(po) && (
      <button 
        onClick={() => {
          setSelectedPOForComparison(po)
          setShowCompareQuotes(true)
        }}
        className="inline-flex items-center px-3 py-2 text-sm font-medium text-green-600 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
      >
        <BarChart3 className="w-4 h-4 mr-1" />
        Compare Quotes ({getQuoteCount(po)})
      </button>
    )}
                  
                  {po.status === 'pending' && (
                    <>
                      <button className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        Edit
                      </button>
                      <button className="inline-flex items-center px-3 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
                        Cancel
                      </button>
                    </>
                  )}
                </div>
                
                <div className="text-xs text-gray-500">
                  Last updated: {formatDate(po.createdAt)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {showCompareQuotes && selectedPOForComparison && (
  <CompareQuotes 
    purchaseOrder={selectedPOForComparison}
    onClose={() => {
      setShowCompareQuotes(false)
      setSelectedPOForComparison(null)
    }}
  />
)}
    </div>
  )
}

export default ViewPO