import { useState, useEffect } from "react"
import { ref, get, update } from "firebase/database"
import { database } from "../../../backend/firebase"
import { useAuth } from "../../context/AuthContext"
import { 
  BarChart3, 
  X, 
  DollarSign, 
  Calendar, 
  Package, 
  User, 
  Clock, 
  FileText,
  Trophy,
  TrendingDown,
  TrendingUp,
  CheckCircle,
  Star,
  Award,
  AlertCircle,
  Crown
} from "lucide-react"

const CompareQuotes = ({ purchaseOrder, onClose }) => {
  const { currentUser } = useAuth()
  const [quotes, setQuotes] = useState([])
  const [suppliers, setSuppliers] = useState({})
  const [loading, setLoading] = useState(true)
  const [awarding, setAwarding] = useState(false)
  const [sortBy, setSortBy] = useState('totalValue')
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [selectedWinner, setSelectedWinner] = useState(null)

  useEffect(() => {
    const fetchQuotesAndSuppliers = async () => {
      if (!purchaseOrder.quotes) {
        setLoading(false)
        return
      }

      try {
        // Fetch supplier details
        const suppliersSnapshot = await get(ref(database, "users"))
        let suppliersData = {}
        if (suppliersSnapshot.exists()) {
          suppliersData = suppliersSnapshot.val()
          setSuppliers(suppliersData)
        }

        // Process quotes
        const quotesArray = Object.keys(purchaseOrder.quotes).map(supplierId => {
          const quote = purchaseOrder.quotes[supplierId]
          const totalValue = quote.items.reduce((sum, item) => sum + item.totalPrice, 0)
          
          return {
            supplierId,
            supplierName: suppliersData[supplierId]?.displayName || 'Unknown Supplier',
            ...quote,
            totalValue
          }
        })

        // Sort quotes
        const sortedQuotes = quotesArray.sort((a, b) => {
          switch (sortBy) {
            case 'totalValue':
              return a.totalValue - b.totalValue // Lowest first
            case 'submittedAt':
              return b.submittedAt - a.submittedAt // Newest first
            case 'validUntil':
              return new Date(a.validUntil) - new Date(b.validUntil) // Earliest expiry first
            default:
              return a.totalValue - b.totalValue
          }
        })

        setQuotes(sortedQuotes)
      } catch (error) {
        console.error("Error fetching quotes:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchQuotesAndSuppliers()
  }, [purchaseOrder, sortBy])

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatDateString = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const isQuoteExpired = (validUntil) => {
    return new Date(validUntil) < new Date()
  }

  const getLowestQuote = () => {
    if (quotes.length === 0) return null
    return quotes.reduce((lowest, quote) => 
      quote.totalValue < lowest.totalValue ? quote : lowest
    )
  }

  const getQuoteRank = (quote) => {
    const sortedByValue = [...quotes].sort((a, b) => a.totalValue - b.totalValue)
    return sortedByValue.findIndex(q => q.supplierId === quote.supplierId) + 1
  }

  const handleSelectWinner = (quote) => {
    setSelectedWinner(quote)
    setShowConfirmModal(true)
  }

  const confirmAwardQuote = async () => {
    if (!selectedWinner || !currentUser) return

    setAwarding(true)
    try {
      const updates = {}
      const awardedAt = Date.now()

      // Update all quote statuses
      quotes.forEach(quote => {
        if (quote.supplierId === selectedWinner.supplierId) {
          // Mark winner as awarded
          updates[`purchaseOrders/${purchaseOrder.id}/quotes/${quote.supplierId}/status`] = "awarded"
        } else {
          // Mark others as rejected
          updates[`purchaseOrders/${purchaseOrder.id}/quotes/${quote.supplierId}/status`] = "rejected"
        }
      })

      // Create awarded quote record
      updates[`purchaseOrders/${purchaseOrder.id}/awardedQuote`] = {
        supplierId: selectedWinner.supplierId,
        awardedAt: awardedAt,
        awardedBy: currentUser.uid,
        items: selectedWinner.items.map(item => ({
          itemId: item.itemId,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          ...(item.remarks && { remarks: item.remarks })
        }))
      }

      // Update purchase order status to awarded
      updates[`purchaseOrders/${purchaseOrder.id}/status`] = "awarded"

      await update(ref(database), updates)

      // Close modals and refresh
      setShowConfirmModal(false)
      setSelectedWinner(null)
      onClose()
      
      // You might want to trigger a refresh of the parent component here
      window.location.reload()

    } catch (error) {
      console.error("Error awarding quote:", error)
      alert("Failed to award quote. Please try again.")
    } finally {
      setAwarding(false)
    }
  }

  const lowestQuote = getLowestQuote()
  const hasAwardedQuote = purchaseOrder.awardedQuote
  const awardedSupplierId = hasAwardedQuote?.supplierId

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading quotes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-7xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <BarChart3 className="w-6 h-6 text-blue-600 mr-2" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Compare Quotes</h2>
              <p className="text-sm text-gray-600">{purchaseOrder.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {quotes.length === 0 ? (
            <div className="text-center py-12">
              <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Quotes Submitted</h3>
              <p className="text-gray-600">No suppliers have submitted quotes for this purchase order yet.</p>
            </div>
          ) : (
            <>
              {/* Award Status Banner */}
              {hasAwardedQuote && (
                <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center">
                    <Crown className="w-5 h-5 text-yellow-600 mr-2" />
                    <div>
                      <h3 className="text-yellow-800 font-semibold">Quote Already Awarded</h3>
                      <p className="text-yellow-700 text-sm">
                        This purchase order has been awarded to {suppliers[awardedSupplierId]?.displayName || 'Unknown Supplier'} on {formatDate(hasAwardedQuote.awardedAt)}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Summary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <FileText className="w-5 h-5 text-blue-600 mr-2" />
                    <div>
                      <p className="text-sm text-blue-600">Total Quotes</p>
                      <p className="text-2xl font-bold text-blue-700">{quotes.length}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <TrendingDown className="w-5 h-5 text-green-600 mr-2" />
                    <div>
                      <p className="text-sm text-green-600">Lowest Quote</p>
                      <p className="text-2xl font-bold text-green-700">
                        ₱{lowestQuote?.totalValue.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-orange-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <TrendingUp className="w-5 h-5 text-orange-600 mr-2" />
                    <div>
                      <p className="text-sm text-orange-600">Highest Quote</p>
                      <p className="text-2xl font-bold text-orange-700">
                        ₱{Math.max(...quotes.map(q => q.totalValue)).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <BarChart3 className="w-5 h-5 text-purple-600 mr-2" />
                    <div>
                      <p className="text-sm text-purple-600">Average Quote</p>
                      <p className="text-2xl font-bold text-purple-700">
                        ₱{(quotes.reduce((sum, q) => sum + q.totalValue, 0) / quotes.length).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sort Options */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Quote Comparison</h3>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="totalValue">Sort by Total Value (Low to High)</option>
                  <option value="submittedAt">Sort by Submission Date</option>
                  <option value="validUntil">Sort by Expiry Date</option>
                </select>
              </div>

              {/* Quotes List */}
              <div className="space-y-4">
                {quotes.map((quote, index) => {
                  const isLowest = quote.supplierId === lowestQuote?.supplierId
                  const isExpired = isQuoteExpired(quote.validUntil)
                  const rank = getQuoteRank(quote)
                  const isAwarded = quote.status === 'awarded'
                  const isRejected = quote.status === 'rejected'
                  
                  return (
                    <div 
                      key={quote.supplierId} 
                      className={`bg-white border-2 rounded-lg p-6 transition-all ${
                        isAwarded ? 'border-yellow-300 bg-yellow-50' : 
                        isRejected ? 'border-red-300 bg-red-50' :
                        isLowest ? 'border-green-300 bg-green-50' : 'border-gray-200'
                      } ${isExpired ? 'opacity-75' : ''}`}
                    >
                      {/* Quote Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center">
                            <User className="w-5 h-5 text-gray-600 mr-2" />
                            <h4 className="text-lg font-semibold text-gray-900">
                              {quote.supplierName}
                            </h4>
                          </div>
                          
                          {isAwarded && (
                            <div className="flex items-center bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">
                              <Crown className="w-4 h-4 mr-1" />
                              <span className="text-sm font-medium">Winner</span>
                            </div>
                          )}
                          
                          {isRejected && (
                            <div className="flex items-center bg-red-100 text-red-700 px-2 py-1 rounded-full">
                              <X className="w-4 h-4 mr-1" />
                              <span className="text-sm font-medium">Not Selected</span>
                            </div>
                          )}
                          
                          {!hasAwardedQuote && isLowest && (
                            <div className="flex items-center bg-green-100 text-green-700 px-2 py-1 rounded-full">
                              <Trophy className="w-4 h-4 mr-1" />
                              <span className="text-sm font-medium">Lowest Quote</span>
                            </div>
                          )}
                          
                          <div className="flex items-center bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                            <Star className="w-4 h-4 mr-1" />
                            <span className="text-sm">Rank #{rank}</span>
                          </div>

                          {isExpired && (
                            <div className="bg-red-100 text-red-700 px-2 py-1 rounded-full">
                              <span className="text-sm font-medium">Expired</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900">
                            ₱{quote.totalValue.toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-500">Total Value</p>
                          
                          {/* Select Winner Button */}
                          {!hasAwardedQuote && !isExpired && currentUser && (
                            <button
                              onClick={() => handleSelectWinner(quote)}
                              className="mt-2 px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                            >
                              <Award className="w-4 h-4 mr-1" />
                              Select Winner
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Quote Details */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <Clock className="w-4 h-4 mr-2" />
                          <div>
                            <p className="font-medium">Submitted</p>
                            <p>{formatDate(quote.submittedAt)}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="w-4 h-4 mr-2" />
                          <div>
                            <p className="font-medium">Valid Until</p>
                            <p className={isExpired ? 'text-red-600' : ''}>
                              {formatDateString(quote.validUntil)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center text-sm text-gray-600">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          <div>
                            <p className="font-medium">Status</p>
                            <p className={`capitalize ${
                              isAwarded ? 'text-yellow-600 font-semibold' :
                              isRejected ? 'text-red-600 font-semibold' : ''
                            }`}>
                              {quote.status || 'submitted'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Items Breakdown */}
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                          <Package className="w-4 h-4 mr-1" />
                          Item Breakdown
                        </h5>
                        <div className="bg-gray-50 rounded-lg p-3">
                          <div className="space-y-2">
                            {quote.items.map((item, itemIndex) => {
                              const originalItem = purchaseOrder.items.find(oi => oi.itemId === item.itemId)
                              return (
                                <div key={itemIndex} className="flex justify-between items-center text-sm">
                                  <div className="flex-1">
                                    <span className="font-medium text-gray-700">
                                      {originalItem?.itemName || 'Unknown Item'}
                                    </span>
                                    <span className="text-gray-500 ml-2">
                                      (Qty: {originalItem?.quantity})
                                    </span>
                                  </div>
                                  <div className="text-right">
                                    <div className="flex items-center space-x-2">
                                      <span className="text-gray-600">
                                        ₱{item.unitPrice.toFixed(2)}/unit
                                      </span>
                                      <span className="font-medium text-gray-900">
                                        = ₱{item.totalPrice.toFixed(2)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              )
                            })}
                            
                            {quote.items.some(item => item.remarks) && (
                              <div className="mt-3 pt-2 border-t border-gray-200">
                                <p className="text-xs font-medium text-gray-600 mb-1">Remarks:</p>
                                {quote.items.filter(item => item.remarks).map((item, idx) => (
                                  <p key={idx} className="text-xs text-gray-500 italic">
                                    • {item.remarks}
                                  </p>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && selectedWinner && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[60]">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <AlertCircle className="w-6 h-6 text-yellow-500 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Confirm Award</h3>
              </div>
              
              <p className="text-gray-600 mb-4">
                Are you sure you want to award this purchase order to{' '}
                <span className="font-semibold">{selectedWinner.supplierName}</span>{' '}
                for a total of{' '}
                <span className="font-semibold text-green-600">₱{selectedWinner.totalValue.toFixed(2)}</span>?
              </p>
              
              <div className="bg-yellow-50 p-3 rounded-lg mb-4">
                <p className="text-sm text-yellow-800">
                  <strong>Warning:</strong> This action cannot be undone. All other quotes will be marked as rejected.
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowConfirmModal(false)
                    setSelectedWinner(null)
                  }}
                  className="flex-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  disabled={awarding}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmAwardQuote}
                  disabled={awarding}
                  className="flex-1 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {awarding ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Awarding...
                    </>
                  ) : (
                    <>
                      <Crown className="w-4 h-4 mr-2" />
                      Award Quote
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CompareQuotes