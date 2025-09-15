import { useState, useEffect } from "react"
import { ref, get } from "firebase/database"
import { database } from "../../../backend/firebase"
import { useAuth } from "../../context/AuthContext"
import SubmitQuote from "./SubmitQuote"
import { 
  Mail, 
  Calendar, 
  Package, 
  User, 
  Clock, 
  FileText,
  Eye,
  ChevronDown,
  ChevronUp,
  Lock,
  Globe,
  UserCheck,
  CheckCircle,
  DollarSign,
  Crown,
  XCircle,
  AlertTriangle,
  Award
} from "lucide-react"

const ViewPOInvitations = () => {
  const [invitedPOs, setInvitedPOs] = useState([])
  const [users, setUsers] = useState({})
  const [userQuotes, setUserQuotes] = useState({}) // Store user's quotes for each PO
  const [loading, setLoading] = useState(true)
  const [expandedPO, setExpandedPO] = useState(null)
  const [showSubmitQuote, setShowSubmitQuote] = useState(false)
  const [selectedPO, setSelectedPO] = useState(null)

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

  // Fetch purchase orders where current supplier is invited
  useEffect(() => {
    const fetchInvitedPOs = async () => {
      if (!currentUser) return

      try {
        const snapshot = await get(ref(database, "purchaseOrders"))
        if (snapshot.exists()) {
          const data = snapshot.val()
          const invitedPOsList = Object.keys(data)
            .filter(id => {
              const po = data[id]
              // Include POs where supplier is specifically invited OR public POs
              return (
                po.invitedSuppliers?.includes(currentUser.uid) ||
                po.privacyStatus === "public"
              )
            })
            .map(id => ({
              id,
              ...data[id],
              // Mark if this is a direct invitation vs public
              isDirectInvitation: data[id].invitedSuppliers?.includes(currentUser.uid)
            }))
            .sort((a, b) => b.createdAt - a.createdAt) // Sort by newest first
          
          setInvitedPOs(invitedPOsList)

          // Extract user quotes for each PO
          const quotes = {}
          invitedPOsList.forEach(po => {
            if (po.quotes && po.quotes[currentUser.uid]) {
              quotes[po.id] = po.quotes[currentUser.uid]
            }
          })
          setUserQuotes(quotes)
        }
      } catch (error) {
        console.error("Error fetching invited POs:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchInvitedPOs()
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
      case 'awarded':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getInvitationType = (po) => {
    if (po.isDirectInvitation && po.privacyStatus === "private") {
      return {
        icon: Lock,
        text: "Private Invitation",
        bgColor: "bg-purple-50",
        textColor: "text-purple-600",
        borderColor: "border-purple-200"
      }
    } else if (po.isDirectInvitation && po.privacyStatus === "public") {
      return {
        icon: UserCheck,
        text: "Direct Invitation",
        bgColor: "bg-blue-50",
        textColor: "text-blue-600",
        borderColor: "border-blue-200"
      }
    } else {
      return {
        icon: Globe,
        text: "Public",
        bgColor: "bg-green-50",
        textColor: "text-green-600",
        borderColor: "border-green-200"
      }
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

  // Get quote status (awarded, rejected, or submitted)
  const getQuoteStatus = (poId) => {
    const quote = userQuotes[poId]
    if (!quote) return null
    return quote.status || 'submitted'
  }

  // Get award information
  const getAwardInfo = (po) => {
    if (!po.awardedQuote) return null
    
    const isWinner = po.awardedQuote.supplierId === currentUser.uid
    const winnerName = users[po.awardedQuote.supplierId]?.displayName || 'Unknown Supplier'
    
    return {
      isWinner,
      winnerName,
      awardedAt: po.awardedQuote.awardedAt,
      awardedBy: po.awardedQuote.awardedBy
    }
  }

  // Filter POs into categories
  const directInvitations = invitedPOs.filter(po => po.isDirectInvitation)
  const publicPOs = invitedPOs.filter(po => !po.isDirectInvitation && po.privacyStatus === "public")

  const handleQuoteSubmitSuccess = () => {
    // Refresh the data after successful quote submission
    window.location.reload()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading your purchase order invitations...</p>
        </div>
      </div>
    )
  }

  const POCard = ({ po }) => {
    const invitationType = getInvitationType(po)
    const IconComponent = invitationType.icon
    const hasQuote = hasSubmittedQuote(po.id)
    const quoteTotal = getQuoteTotal(po.id)
    const quoteStatus = getQuoteStatus(po.id)
    const awardInfo = getAwardInfo(po)

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {/* PO Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h3 className="text-xl font-semibold text-gray-900">{po.title}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(po.status)}`}>
                  {po.status?.charAt(0).toUpperCase() + po.status?.slice(1)}
                </span>
                <div className={`flex items-center ${invitationType.textColor} ${invitationType.bgColor} px-2 py-1 rounded-full border ${invitationType.borderColor}`}>
                  <IconComponent className="w-3 h-3 mr-1" />
                  <span className="text-xs font-medium">{invitationType.text}</span>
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

              {/* Award Status Banner */}
              {awardInfo && (
                <div className={`mt-3 p-3 rounded-lg border ${
                  awardInfo.isWinner 
                    ? 'bg-yellow-50 border-yellow-200' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-center">
                    {awardInfo.isWinner ? (
                      <Crown className="w-5 h-5 text-yellow-600 mr-2" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 mr-2" />
                    )}
                    <div className="flex-1">
                      {awardInfo.isWinner ? (
                        <div>
                          <h4 className="text-yellow-800 font-semibold">Congratulations! You Won This Bid!</h4>
                          <p className="text-yellow-700 text-sm">
                            Your quote was selected on {formatDate(awardInfo.awardedAt)}
                          </p>
                        </div>
                      ) : (
                        <div>
                          <h4 className="text-red-800 font-semibold">Bid Not Selected</h4>
                          <p className="text-red-700 text-sm">
                            This order was awarded to {awardInfo.winnerName} on {formatDate(awardInfo.awardedAt)}
                          </p>
                        </div>
                      )}
                    </div>
                    {awardInfo.isWinner && (
                      <div className="text-right">
                        <div className="flex items-center text-yellow-600 bg-yellow-100 px-3 py-1 rounded-full">
                          <Award className="w-4 h-4 mr-1" />
                          <span className="text-sm font-medium">Winner</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Quote Status */}
              {hasQuote && !awardInfo && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-green-700 text-sm font-medium">Your Quote:</span>
                    <span className="text-green-600 font-bold">₱{quoteTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-green-600 text-xs">Submitted:</span>
                    <span className="text-green-600 text-xs">{formatDateTime(userQuotes[po.id].submittedAt)}</span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-green-600 text-xs">Status:</span>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      quoteStatus === 'awarded' ? 'bg-yellow-100 text-yellow-700' :
                      quoteStatus === 'rejected' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {quoteStatus?.charAt(0).toUpperCase() + quoteStatus?.slice(1)}
                    </span>
                  </div>
                </div>
              )}

              {/* Quote Status with Award Info */}
              {hasQuote && awardInfo && (
                <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 text-sm font-medium">Your Quote:</span>
                    <span className="text-gray-600 font-bold">₱{quoteTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-gray-600 text-xs">Final Status:</span>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      awardInfo.isWinner ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {awardInfo.isWinner ? 'Awarded' : 'Not Selected'}
                    </span>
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
                                    <div>Unit: ₱{quoteItem.unitPrice.toFixed(2)}</div>
                                    <div className="font-semibold">Total: ₱{quoteItem.totalPrice.toFixed(2)}</div>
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
                    <span className="text-gray-600">Invitation Type:</span>
                    <div className={`flex items-center ${invitationType.textColor} ${invitationType.bgColor} px-2 py-1 rounded-full border ${invitationType.borderColor}`}>
                      <IconComponent className="w-3 h-3 mr-1" />
                      <span className="text-xs font-medium">{invitationType.text}</span>
                    </div>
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
                      <span className="text-gray-600">Total Invited Suppliers:</span>
                      <span className="font-medium text-gray-900">{po.invitedSuppliers.length}</span>
                    </div>
                  )}
                  {awardInfo && (
                    <div className="pt-3 border-t border-gray-200">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Award Status:</span>
                        <span className={`font-medium ${
                          awardInfo.isWinner ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {awardInfo.isWinner ? 'You Won!' : 'Not Selected'}
                        </span>
                      </div>
                      <div className="flex justify-between mt-1">
                        <span className="text-gray-600">Winner:</span>
                        <span className="font-medium text-gray-900">{awardInfo.winnerName}</span>
                      </div>
                      <div className="flex justify-between mt-1">
                        <span className="text-gray-600">Awarded On:</span>
                        <span className="text-gray-900">{formatDate(awardInfo.awardedAt)}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action buttons */}
                <div className="mt-4 flex space-x-3">
                  {awardInfo ? (
                    // Show different buttons based on award status
                    awardInfo.isWinner ? (
                      <div className="flex-1">
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
                          <Crown className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                          <p className="text-yellow-800 font-medium">Congratulations!</p>
                          <p className="text-yellow-700 text-sm">You won this contract</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1">
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
                          <XCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
                          <p className="text-red-800 font-medium">Better luck next time</p>
                          <p className="text-red-700 text-sm">Your bid was not selected</p>
                        </div>
                      </div>
                    )
                  ) : hasQuote ? (
                    // Show view quote options if quote submitted but not awarded yet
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
                    // Show submit bid options if no quote submitted
                    <>
                      <button 
                        onClick={() => {
                          setSelectedPO(po)
                          setShowSubmitQuote(true)
                        }}
                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center"
                        disabled={po.status === 'awarded' || po.status === 'rejected'}
                      >
                        <DollarSign className="w-4 h-4 mr-2" />
                        {po.status === 'awarded' || po.status === 'rejected' ? 'Bidding Closed' : 'Submit Bid'}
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
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <Mail className="w-8 h-8 mr-3 text-blue-600" />
          Purchase Order Invitations
        </h1>
        <p className="text-gray-600 mt-2">
          View purchase orders you've been invited to bid on, plus public opportunities
        </p>
      </div>

      {invitedPOs.length === 0 ? (
        <div className="text-center py-12">
          <Mail className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Invitations Available</h3>
          <p className="text-gray-600">You haven't been invited to any purchase orders yet. Check the Public Purchase Orders page for open opportunities.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Direct Invitations Section */}
          {directInvitations.length > 0 && (
            <div>
              <div className="flex items-center mb-4">
                <UserCheck className="w-6 h-6 text-purple-600 mr-2" />
                <h2 className="text-xl font-semibold text-gray-900">
                  Direct Invitations ({directInvitations.length})
                </h2>
              </div>
              <div className="space-y-4">
                {directInvitations.map((po) => (
                  <POCard key={po.id} po={po} />
                ))}
              </div>
            </div>
          )}

          {/* Public POs Section */}
          {publicPOs.length > 0 && (
            <div>
              <div className="flex items-center mb-4">
                <Globe className="w-6 h-6 text-green-600 mr-2" />
                <h2 className="text-xl font-semibold text-gray-900">
                  Public Purchase Orders ({publicPOs.length})
                </h2>
              </div>
              <div className="space-y-4">
                {publicPOs.map((po) => (
                  <POCard key={po.id} po={po} />
                ))}
              </div>
            </div>
          )}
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

export default ViewPOInvitations