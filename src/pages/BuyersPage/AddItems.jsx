// pages/AddItems.jsx
import { useState } from 'react'
import { 
  Plus, 
  Trash2, 
  Save, 
  Package, 
  DollarSign,
  Hash,
  FileText,
  AlertCircle,
  CheckCircle,
  Loader2
} from 'lucide-react'
import { ref, push, set } from 'firebase/database'
import { database } from '../../../backend/firebase' // Adjust import path as needed
import { useAuth } from '../../context/AuthContext'

const AddItems = () => {
  const { currentUser } = useAuth()
  const [items, setItems] = useState([{
    id: Date.now(),
    itemName: '',
    category: '',
    description: '',
    unit: '',
    estimatedPrice: '',
    specifications: ''
  }])
  
  const [loading, setLoading] = useState(false)
  const [notification, setNotification] = useState(null)

  const categories = [
    'Office Supplies',
    'Electronics',
    'Furniture',
    'Software',
    'Hardware',
    'Services',
    'Raw Materials',
    'Equipment',
    'Maintenance',
    'Other'
  ]

  const units = [
    'Piece (pc)',
    'Set',
    'Box',
    'Pack',
    'Kilogram (kg)',
    'Gram (g)',
    'Liter (L)',
    'Meter (m)',
    'Square Meter (m²)',
    'Cubic Meter (m³)',
    'Hour',
    'Day',
    'Month',
    'Year',
    'Service'
  ]

  const addNewItem = () => {
    setItems([...items, {
      id: Date.now(),
      itemName: '',
      category: '',
      description: '',
      unit: '',
      estimatedPrice: '',
      specifications: ''
    }])
  }

  const removeItem = (id) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id))
    }
  }

  const updateItem = (id, field, value) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ))
  }

  const validateItems = () => {
    return items.every(item => 
      item.itemName.trim() && 
      item.category && 
      item.unit && 
      item.estimatedPrice
    )
  }

  const showNotification = (type, message) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), 5000)
  }

  const saveItems = async () => {
    if (!validateItems()) {
      showNotification('error', 'Please fill in all required fields for all items')
      return
    }

    setLoading(true)
    try {
     const itemsRef = ref(database, `items/${currentUser?.uid}/userItems`)

      
      // Process each item
      const savePromises = items.map(async (item) => {
        const itemData = {
          itemName: item.itemName.trim(),
          category: item.category,
          description: item.description.trim(),
          unit: item.unit,
          estimatedPrice: parseFloat(item.estimatedPrice),
          specifications: item.specifications.trim(),
          createdBy: currentUser?.uid,
          createdByEmail: currentUser?.email,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: 'active'
        }

        // Push creates a new child with auto-generated key
        const newItemRef = push(itemsRef)
        await set(newItemRef, itemData)
        return newItemRef.key
      })

      const savedItemKeys = await Promise.all(savePromises)
      
      showNotification('success', `Successfully saved ${items.length} item(s) to database`)
      
      // Reset form
      setItems([{
        id: Date.now(),
        itemName: '',
        category: '',
        description: '',
        unit: '',
        estimatedPrice: '',
        specifications: ''
      }])

      console.log('Items saved with keys:', savedItemKeys)
    } catch (error) {
      console.error('Error saving items:', error)
      showNotification('error', 'Failed to save items. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add Items</h1>
          <p className="text-gray-600 mt-1">Add new items to your inventory catalog</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={addNewItem}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Item</span>
          </button>
          <button
            onClick={saveItems}
            disabled={loading || !validateItems()}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{loading ? 'Saving...' : 'Save All Items'}</span>
          </button>
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`flex items-center space-x-2 p-4 rounded-lg ${
          notification.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Items Form */}
      <div className="space-y-6">
        {items.map((item, index) => (
          <div key={item.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            {/* Item Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Package className="w-5 h-5 text-blue-600" />
                <span>Item #{index + 1}</span>
              </h3>
              {items.length > 1 && (
                <button
                  onClick={() => removeItem(item.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Item Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Item Name *
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={item.itemName}
                    onChange={(e) => updateItem(item.id, 'itemName', e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter item name"
                    required
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category *
                </label>
                <select
                  value={item.category}
                  onChange={(e) => updateItem(item.id, 'category', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select category</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              {/* Unit */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Unit *
                </label>
                <select
                  value={item.unit}
                  onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select unit</option>
                  {units.map(unit => (
                    <option key={unit} value={unit}>{unit}</option>
                  ))}
                </select>
              </div>

              {/* Estimated Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estimated Price *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={item.estimatedPrice}
                    onChange={(e) => updateItem(item.id, 'estimatedPrice', e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <textarea
                    value={item.description}
                    onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                    rows="2"
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="Brief description of the item"
                  />
                </div>
              </div>

              {/* Specifications */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Specifications
                </label>
                <textarea
                  value={item.specifications}
                  onChange={(e) => updateItem(item.id, 'specifications', e.target.value)}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  placeholder="Detailed specifications, requirements, or technical details..."
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Package className="w-5 h-5 text-blue-600" />
            <span className="text-blue-900 font-medium">
              Total Items: {items.length}
            </span>
          </div>
          <div className="text-blue-700 text-sm">
            * Required fields must be filled for all items
          </div>
        </div>
      </div>
    </div>
  )
}

export default AddItems