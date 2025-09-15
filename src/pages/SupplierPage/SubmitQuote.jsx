import { useState, useEffect } from "react"
import { ref, update, get } from "firebase/database"
import { database } from "../../../backend/firebase"
import { useAuth } from "../../context/AuthContext"
import { 
  DollarSign, 
  Calendar, 
  Package, 
  FileText, 
  Send, 
  X,
  Calculator,
  AlertCircle,
  Info,
  CheckCircle,
  Eye
} from "lucide-react"

const SubmitQuote = ({ purchaseOrder, onClose, onSubmitSuccess }) => {
  const { currentUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const [checkingExisting, setCheckingExisting] = useState(true)
  const [existingQuote, setExistingQuote] = useState(null)
  const [showExistingQuote, setShowExistingQuote] = useState(false)
  const [validUntil, setValidUntil] = useState('')
  const [itemQuotes, setItemQuotes] = useState(
    purchaseOrder.items.map(item => ({
      itemId: item.itemId,
      itemName: item.itemName,
      quantity: parseInt(item.quantity),
      unitPrice: '',
      totalPrice: 0,
      remarks: ''
    }))
  )
  const [errors, setErrors] = useState({})

  // Check if supplier has already submitted a quote
  useEffect(() => {
    const checkExistingQuote = async () => {
      if (!currentUser) return
      
      setCheckingExisting(true)
      try {
        const snapshot = await get(ref(database, `purchaseOrders/${purchaseOrder.id}/quotes/${currentUser.uid}`))
        if (snapshot.exists()) {
          const quoteData = snapshot.val()
          // Merge quote data with item names for display
          const enrichedItems = quoteData.items.map(quoteItem => {
            const originalItem = purchaseOrder.items.find(item => item.itemId === quoteItem.itemId)
            return {
              ...quoteItem,
              itemName: originalItem?.itemName || 'Unknown Item',
              quantity: originalItem?.quantity || 0
            }
          })
          setExistingQuote({
            ...quoteData,
            items: enrichedItems
          })
        }
      } catch (error) {
        console.error("Error checking existing quote:", error)
      } finally {
        setCheckingExisting(false)
      }
    }

    checkExistingQuote()
  }, [currentUser, purchaseOrder.id, purchaseOrder.items])

  // Calculate total price when unit price changes
  const handleUnitPriceChange = (index, unitPrice) => {
    const newItemQuotes = [...itemQuotes]
    const numericPrice = parseFloat(unitPrice) || 0
    newItemQuotes[index].unitPrice = unitPrice
    newItemQuotes[index].totalPrice = numericPrice * newItemQuotes[index].quantity
    setItemQuotes(newItemQuotes)
    
    // Clear error for this item
    if (errors[`item-${index}`]) {
      setErrors(prev => ({
        ...prev,
        [`item-${index}`]: null
      }))
    }
  }

  const handleRemarksChange = (index, remarks) => {
    const newItemQuotes = [...itemQuotes]
    newItemQuotes[index].remarks = remarks
    setItemQuotes(newItemQuotes)
  }

  const validateForm = () => {
    const newErrors = {}
    
    // Validate valid until date
    if (!validUntil) {
      newErrors.validUntil = 'Quote validity date is required'
    } else {
      const today = new Date().toISOString().split('T')[0]
      if (validUntil <= today) {
        newErrors.validUntil = 'Quote validity date must be in the future'
      }
    }
    
    // Validate item prices
    itemQuotes.forEach((item, index) => {
      if (!item.unitPrice || parseFloat(item.unitPrice) <= 0) {
        newErrors[`item-${index}`] = 'Unit price is required and must be greater than 0'
      }
    })
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmitQuote = async () => {
    if (!validateForm()) {
      return
    }

    setLoading(true)
    
    try {
      // Prepare quote data
      const quoteData = {
        submittedAt: Date.now(),
        status: "submitted",
        items: itemQuotes.map(item => ({
          itemId: item.itemId,
          unitPrice: parseFloat(item.unitPrice),
          totalPrice: item.totalPrice,
          ...(item.remarks && { remarks: item.remarks })
        })),
        validUntil: validUntil
      }

      // Update the purchase order with the new quote
      const updates = {}
      updates[`purchaseOrders/${purchaseOrder.id}/quotes/${currentUser.uid}`] = quoteData
      
      await update(ref(database), updates)
      
      // Call success callback
      if (onSubmitSuccess) {
        onSubmitSuccess()
      }
      
      // Close modal
      onClose()
      
    } catch (error) {
      console.error("Error submitting quote:", error)
      setErrors({ submit: "Failed to submit quote. Please try again." })
    } finally {
      setLoading(false)
    }
  }

  // Calculate total quote value
  const totalQuoteValue = itemQuotes.reduce((sum, item) => sum + item.totalPrice, 0)
  const existingTotalValue = existingQuote?.items.reduce((sum, item) => sum + item.totalPrice, 0) || 0

  // Get minimum date for validation (tomorrow)
  const minDate = new Date()
  minDate.setDate(minDate.getDate() + 1)
  const minDateString = minDate.toISOString().split('T')[0]

  // Format date for display
  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatDateFromString = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (checkingExisting) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Checking existing quotes...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <DollarSign className="w-6 h-6 text-green-600 mr-2" />
            <h2 className="text-xl font-semibold text-gray-900">
              {existingQuote ? 'Quote Already Submitted' : 'Submit Quote'}
            </h2>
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
          {/* Existing Quote Notice */}
          {existingQuote && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start">
                <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5" />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-green-800 mb-2">Quote Already Submitted</h3>
                  <p className="text-green-700 mb-3">
                    You have already submitted a quote for this purchase order on {formatDate(existingQuote.submittedAt)}. 
                    Each supplier can only submit one quote per purchase order.
                  </p>
                  <button
                    onClick={() => setShowExistingQuote(!showExistingQuote)}
                    className="flex items-center text-green-600 hover:text-green-700 font-medium"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    {showExistingQuote ? 'Hide Quote Details' : 'View Quote Details'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Show existing quote details */}
          {existingQuote && showExistingQuote && (
            <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <h4 className="text-lg font-semibold text-gray-900 mb-3">Your Submitted Quote</h4>
              
              {/* Quote Summary */}
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-green-700 font-medium">Total Quote Value:</span>
                  <span className="text-xl font-bold text-green-600">
                    ${existingTotalValue.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-green-700 text-sm">Valid Until:</span>
                  <span className="text-green-600 text-sm font-medium">
                    {formatDateFromString(existingQuote.validUntil)}
                  </span>
                </div>
              </div>

              {/* Quote Items */}
              <div className="space-y-3">
                <h5 className="font-medium text-gray-900">Quoted Items:</h5>
                {existingQuote.items.map((item, index) => (
                  <div key={item.itemId} className="bg-white p-3 rounded-lg border border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{item.itemName}</p>
                        <p className="text-xs text-gray-600">ID: {item.itemId}</p>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-600">Qty: </span>
                        <span className="font-medium">{item.quantity}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-600">Unit Price: </span>
                        <span className="font-medium text-green-600">₱
{item.unitPrice.toFixed(2)}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-600">Total: </span>
                        <span className="font-medium text-green-600">₱
{item.totalPrice.toFixed(2)}</span>
                      </div>
                      {item.remarks && (
                        <div className="md:col-span-4 text-sm">
                          <span className="text-gray-600">Remarks: </span>
                          <span className="text-gray-900">{item.remarks}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Only show quote form if no existing quote */}
          {!existingQuote && (
            <>
              {/* Single Submission Notice */}
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start">
                  <Info className="w-5 h-5 text-blue-500 mr-3 mt-0.5" />
                  <div>
                    <h3 className="text-blue-800 font-semibold mb-1">Important Notice</h3>
                    <p className="text-blue-700 text-sm">
                      You can only submit <strong>one quote</strong> for this purchase order. 
                      Please review all details carefully before submitting as you will not be able to modify or resubmit your quote.
                    </p>
                  </div>
                </div>
              </div>

              {/* PO Info */}
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">{purchaseOrder.title}</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-blue-700 font-medium">PO ID:</span>
                    <span className="ml-2 font-mono text-blue-900">{purchaseOrder.id}</span>
                  </div>
                  <div>
                    <span className="text-blue-700 font-medium">Expected Delivery:</span>
                    <span className="ml-2 text-blue-900">
                      {new Date(purchaseOrder.expectedDelivery).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items to Quote */}
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Package className="w-5 h-5 mr-2 text-purple-600" />
                  Items to Quote
                </h4>
                
                <div className="space-y-4">
                  {itemQuotes.map((item, index) => (
                    <div key={item.itemId} className="border border-gray-200 rounded-lg p-4">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Item Info */}
                        <div>
                          <h5 className="font-medium text-gray-900 mb-1">{item.itemName}</h5>
                          <p className="text-sm text-gray-600 mb-2">Item ID: {item.itemId}</p>
                          <p className="text-sm text-gray-600">Quantity: <span className="font-medium">{item.quantity}</span></p>
                        </div>
                        
                        {/* Pricing */}
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Unit Price *
                            </label>
                            <div className="relative">
                              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                              <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={item.unitPrice}
                                onChange={(e) => handleUnitPriceChange(index, e.target.value)}
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                  errors[`item-${index}`] ? 'border-red-300' : 'border-gray-300'
                                }`}
                                placeholder="0.00"
                              />
                            </div>
                            {errors[`item-${index}`] && (
                              <p className="text-red-500 text-xs mt-1">{errors[`item-${index}`]}</p>
                            )}
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Total Price
                            </label>
                            <div className="flex items-center p-2 bg-gray-50 border border-gray-200 rounded-lg">
                              <Calculator className="w-4 h-4 text-gray-400 mr-2" />
                              <span className="font-medium text-green-600">
                                ₱
{item.totalPrice.toFixed(2)}
                              </span>
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Remarks (Optional)
                            </label>
                            <textarea
                              value={item.remarks}
                              onChange={(e) => handleRemarksChange(index, e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              rows="2"
                              placeholder="Any additional notes about this item..."
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quote Summary */}
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-green-700 font-medium">Total Quote Value:</span>
                  <span className="text-2xl font-bold text-green-600">
                    ₱
{totalQuoteValue.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Quote Validity */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  Quote Valid Until *
                </label>
                <input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  min={minDateString}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.validUntil ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.validUntil && (
                  <p className="text-red-500 text-sm mt-1">{errors.validUntil}</p>
                )}
                <p className="text-gray-500 text-xs mt-1">
                  Select the date until when this quote will be valid
                </p>
              </div>

              {/* General Error */}
              {errors.submit && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                  <span className="text-red-700">{errors.submit}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            disabled={loading}
          >
            {existingQuote ? 'Close' : 'Cancel'}
          </button>
          {!existingQuote && (
            <button
              onClick={handleSubmitQuote}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit Quote
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default SubmitQuote