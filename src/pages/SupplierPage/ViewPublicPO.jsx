import { useState, useEffect } from "react"
import { ref, get } from "firebase/database"
import { database } from "../../../backend/firebase"
import { useAuth } from "../../context/AuthContext"
import SubmitQuote from "./SubmitQuote"
import { 
  Globe, 
  Calendar, 
  Package, 
  User, 
  Clock, 
  FileText,
  Eye,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  DollarSign
} from "lucide-react"

const ViewPublicPO = () => {
  const [showSubmitQuote, setShowSubmitQuote] = useState(false)
  const [selectedPO, setSelectedPO] = useState(null)
  const [publicPOs, setPublicPOs] = useState([])
  const [users, setUsers] = useState({})
  const [userQuotes, setUserQuotes] = useState({}) // Store user's quotes for each PO
  const [loading, setLoading] = useState(true)
  const [expandedPO, setExpandedPO] = useState(null)
  const { currentUser } = useAuth()

  // Fetch users data for displaying buyer names
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const snapshot = await get(ref(database, "users"))
        if (snapshot.exists()) {
          setUsers(snapshot.val())
        }
      } catch (error) {
        console.error("Error fetching users:", error)
      }
    }

    fetchUsers()
  }, [])

  // Fetch public purchase orders
  useEffect(() => {
    const fetchPublicPOs = async () => {
      try {
        const snapshot = await get(ref(database, "purchaseOrders"))
        if (snapshot.exists()) {
          const data = snapshot.val()
          const publicPOsList = Object.keys(data)
            .filter(id => data[id].privacyStatus === "public")
            .map(id => ({
              id,
              ...data[id]
            }))
            .sort((a, b) => b.createdAt - a.createdAt) // Sort by newest first
          
          setPublicPOs(publicPOsList)

          // Extract user quotes for each PO
          const quotes = {}
          publicPOsList.forEach(po => {
            if (po.quotes && po.quotes[currentUser.uid]) {
              quotes[po.id] = po.quotes[currentUser.uid]
            }
          })
          setUserQuotes(quotes)
        }
      } catch (error) {
        console.error("Error fetching public POs:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchPublicPOs()
  }, [currentUser])

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatDateFromString = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatDateTime = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getBuyerName = (buyerId) => {
    return users[buyerId]?.displayName || "Unknown Buyer"
  }

  const toggleExpanded = (poId) => {
    setExpandedPO(expandedPO === poId ? null : poId)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  // Check if user has submitted a quote for a specific PO
  const hasSubmittedQuote = (poId) => {
    return userQuotes[poId] !== undefined
  }

  // Get quote total value
  const getQuoteTotal = (poId) => {
    const quote = userQuotes[poId]
    if (!quote || !quote.items) return 0
    return quote.items.reduce((sum, item) => sum + item.totalPrice, 0)
  }

  const handleQuoteSubmitSuccess = () => {
    // Refresh the data after successful quote submission
    window.location.reload()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading public purchase orders...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <Globe className="w-8 h-8 mr-3 text-green-600" />
          Public Purchase Orders
        </h1>
        <p className="text-gray-600 mt-2">
          Browse all publicly available purchase orders from buyers
        </p>
      </div>

      {publicPOs.length === 0 ? (
        <div className="text-center py-12">
          <Globe className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Public Purchase Orders</h3>
          <p className="text-gray-600">There are currently no public purchase orders available.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {publicPOs.map((po) => {
            const hasQuote = hasSubmittedQuote(po.id)
            const quoteTotal = getQuoteTotal(po.id)

            return (
              <div key={po.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                {/* PO Header */}
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">{po.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(po.status)}`}>
                          {po.status?.charAt(0).toUpperCase() + po.status?.slice(1)}
                        </span>
                        <div className="flex items-center text-green-600 bg-green-50 px-2 py-1 rounded-full">
                          <Globe className="w-3 h-3 mr-1" />
                          <span className="text-xs font-medium">Public</span>
                        </div>
                        {hasQuote && (
                          <div className="flex items-center text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-200">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            <span className="text-xs font-medium">Quote Submitted</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-6 text-sm text-gray-600">
                        <div className="flex items-center">
                          <User className="w-4 h-4 mr-1" />
                          <span>By: {getBuyerName(po.createdBy)}</span>
                        </div>
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          <span>Created: {formatDate(po.createdAt)}</span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span>Order Date: {formatDateFromString(po.date)}</span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span>Expected Delivery: {formatDateFromString(po.expectedDelivery)}</span>
                        </div>
                      </div>

                      {hasQuote && (
                        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center justify-between">
                            <span className="text-green-700 text-sm font-medium">Your Quote:</span>
                            <span className="text-green-600 font-bold">₱
{quoteTotal.toFixed(2)}</span>
                          </div>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-green-600 text-xs">Submitted:</span>
                            <span className="text-green-600 text-xs">{formatDateTime(userQuotes[po.id].submittedAt)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <button
                      onClick={() => toggleExpanded(po.id)}
                      className="flex items-center space-x-2 px-4 py-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        {expandedPO === po.id ? 'Hide Details' : 'View Details'}
                      </span>
                      {expandedPO === po.id ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {po.description && (
                    <p className="mt-3 text-gray-700 leading-relaxed">{po.description}</p>
                  )}
                </div>

                {/* Expanded Details */}
                {expandedPO === po.id && (
                  <div className="p-6 bg-gray-50">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Items List */}
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                          <Package className="w-5 h-5 mr-2 text-purple-600" />
                          Items Requested
                        </h4>
                        <div className="space-y-3">
                          {po.items?.map((item, index) => (
                            <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
                              <div className="flex justify-between items-start">
                                <div>
                                  <h5 className="font-medium text-gray-900">{item.itemName}</h5>
                                  <p className="text-sm text-gray-600">Item ID: {item.itemId}</p>
                                </div>
                                <div className="text-right">
                                  <span className="text-lg font-semibold text-blue-600">
                                    Qty: {item.quantity}
                                  </span>
                                  {hasQuote && userQuotes[po.id].items && (
                                    <div className="mt-1">
                                      {(() => {
                                        const quoteItem = userQuotes[po.id].items.find(qi => qi.itemId === item.itemId)
                                        return quoteItem ? (
                                          <div className="text-sm text-green-600">
                                            <div>Unit: ₱
{quoteItem.unitPrice.toFixed(2)}</div>
                                            <div className="font-semibold">Total: ₱
{quoteItem.totalPrice.toFixed(2)}</div>
                                          </div>
                                        ) : null
                                      })()}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Additional Info */}
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                          <FileText className="w-5 h-5 mr-2 text-blue-600" />
                          Purchase Order Details
                        </h4>
                        <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-3">
                          <div className="flex justify-between">
                            <span className="text-gray-600">PO ID:</span>
                            <span className="font-medium text-gray-900 font-mono text-sm">{po.id}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Status:</span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(po.status)}`}>
                              {po.status?.charAt(0).toUpperCase() + po.status?.slice(1)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Total Items:</span>
                            <span className="font-medium text-gray-900">{po.items?.length || 0}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Total Quantity:</span>
                            <span className="font-medium text-gray-900">
                              {po.items?.reduce((sum, item) => sum + parseInt(item.quantity), 0) || 0}
                            </span>
                          </div>
                          {po.invitedSuppliers && po.invitedSuppliers.length > 0 && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Specifically Invited:</span>
                              <span className="font-medium text-gray-900">{po.invitedSuppliers.length} suppliers</span>
                            </div>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="mt-4 flex space-x-3">
                          {hasQuote ? (
                            <>
                              <button 
                                onClick={() => {
                                  setSelectedPO(po)
                                  setShowSubmitQuote(true)
                                }}
                                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center"
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                View Submitted Quote
                              </button>
                              <button className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors font-medium">
                                Save for Later
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                onClick={() => {
                                  setSelectedPO(po)
                                  setShowSubmitQuote(true)
                                }}
                                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center"
                              >
                                <DollarSign className="w-4 h-4 mr-2" />
                                Submit Bid
                              </button>
                              <button className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors font-medium">
                                Save for Later
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {showSubmitQuote && selectedPO && (
        <SubmitQuote 
          purchaseOrder={selectedPO}
          onClose={() => {
            setShowSubmitQuote(false)
            setSelectedPO(null)
          }}
          onSubmitSuccess={handleQuoteSubmitSuccess}
        />
      )}
    </div>
  )
}

export default ViewPublicPO