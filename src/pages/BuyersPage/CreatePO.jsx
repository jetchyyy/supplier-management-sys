import { useState, useEffect } from "react"
import { ref, get, push } from "firebase/database"
import { database } from "../../../backend/firebase"
import { useAuth } from "../../context/AuthContext"
import { Plus, FileText, Users, Calendar, Lock, Globe, Heart, Star, Filter } from "lucide-react"

const CreatePO = () => {
  const [suppliers, setSuppliers] = useState([])
  const [favoriteSuppliers, setFavoriteSuppliers] = useState([])
  const [userItems, setUserItems] = useState([])
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const { currentUser } = useAuth()

  const [poData, setPoData] = useState({
    title: "",
    description: "",
    invitedSuppliers: [],
    date: "",
    expectedDelivery: "",
    items: [{ itemId: "", itemName: "", quantity: 1 }],
    privacyStatus: "public" // Default to public
  })

  // 🔹 Fetch suppliers and favorites
  useEffect(() => {
    const fetchSuppliersAndFavorites = async () => {
      try {
        // Fetch all suppliers
        const suppliersSnapshot = await get(ref(database, "users"))
        if (suppliersSnapshot.exists()) {
          const data = suppliersSnapshot.val()
          const supplierList = Object.keys(data)
            .filter((id) => data[id].role === "supplier")
            .map((id) => ({
              id,
              name: data[id].displayName || "Unnamed Supplier",
              email: data[id].email,
              photoURL: data[id].photoURL,
              companyName: data[id].companyName,
              isActive: data[id].isActive
            }))
          setSuppliers(supplierList)
        }

        // Fetch current user's favorite suppliers
        if (currentUser) {
          const favoritesSnapshot = await get(ref(database, `favoriteSuppliers/${currentUser.uid}`))
          if (favoritesSnapshot.exists()) {
            const favorites = favoritesSnapshot.val()
            setFavoriteSuppliers(Object.keys(favorites))
          }
        }
      } catch (error) {
        console.error("Error fetching suppliers and favorites:", error)
      }
    }

    fetchSuppliersAndFavorites()
  }, [currentUser])

  // 🔹 Fetch logged-in user's items
  useEffect(() => {
    const fetchUserItems = async () => {
      try {
        const snapshot = await get(ref(database, `items/${currentUser.uid}/userItems`))
        if (snapshot.exists()) {
          const data = snapshot.val()
          const itemsList = Object.keys(data).map((id) => ({
            id,
            itemName: data[id].itemName || "Unnamed Item",
          }))
          setUserItems(itemsList)
        }
      } catch (error) {
        console.error("Error fetching user items:", error)
      }
    }

    if (currentUser) fetchUserItems()
  }, [currentUser])

  // Filter suppliers based on show favorites toggle
  const displayedSuppliers = showFavoritesOnly 
    ? suppliers.filter(supplier => favoriteSuppliers.includes(supplier.id))
    : suppliers

  const handleChange = (e) => {
    const { name, value } = e.target
    setPoData((prev) => ({ ...prev, [name]: value }))
  }

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...poData.items]
    updatedItems[index][field] = value
    setPoData((prev) => ({ ...prev, items: updatedItems }))
  }

  const addItem = () => {
    setPoData((prev) => ({
      ...prev,
      items: [...prev.items, { itemId: "", itemName: "", quantity: 1 }]
    }))
  }

  const removeItem = (index) => {
    const updatedItems = poData.items.filter((_, i) => i !== index)
    setPoData((prev) => ({ ...prev, items: updatedItems }))
  }

  // 🔹 Toggle privacy status
  const togglePrivacyStatus = () => {
    setPoData((prev) => ({
      ...prev,
      privacyStatus: prev.privacyStatus === "public" ? "private" : "public"
    }))
  }

  // 🔹 Quick select all favorites
  const selectAllFavorites = () => {
    const favSupplierIds = suppliers
      .filter(supplier => favoriteSuppliers.includes(supplier.id))
      .map(supplier => supplier.id)
    
    setPoData((prev) => ({
      ...prev,
      invitedSuppliers: [...new Set([...prev.invitedSuppliers, ...favSupplierIds])]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const poRef = ref(database, "purchaseOrders")
      await push(poRef, {
        ...poData,
        createdBy: currentUser.uid,   // track buyer
        status: "pending",            // PO starts as pending (for bidding)
        createdAt: Date.now()
      })

      alert("Purchase Order created successfully!")

      // reset form
      setPoData({
        title: "",
        description: "",
        invitedSuppliers: [],
        date: "",
        expectedDelivery: "",
        items: [{ itemId: "", itemName: "", quantity: 1 }],
        privacyStatus: "public"
      })
    } catch (error) {
      console.error("Error creating PO:", error)
      alert("Failed to create PO.")
    }
  }

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
          <FileText className="w-6 h-6 mr-2 text-blue-600" />
          Create Purchase Order
        </h2>
        
        {/* Privacy Toggle Button */}
        <div className="flex items-center space-x-3">
          <span className={`text-sm font-medium ${poData.privacyStatus === 'private' ? 'text-gray-500' : 'text-green-600'}`}>
            Public
          </span>
          <button
            type="button"
            onClick={togglePrivacyStatus}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
              poData.privacyStatus === 'private' ? 'bg-gray-600' : 'bg-green-500'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                poData.privacyStatus === 'private' ? 'translate-x-1' : 'translate-x-6'
              }`}
            />
          </button>
          <span className={`text-sm font-medium ${poData.privacyStatus === 'private' ? 'text-gray-600' : 'text-gray-500'}`}>
            Private
          </span>
          {poData.privacyStatus === 'private' ? (
            <Lock className="w-4 h-4 text-gray-600" />
          ) : (
            <Globe className="w-4 h-4 text-green-600" />
          )}
        </div>
      </div>

      {/* Privacy Status Info */}
      <div className={`mb-6 p-3 rounded-lg border-l-4 ${
        poData.privacyStatus === 'private' 
          ? 'bg-gray-50 border-gray-400' 
          : 'bg-green-50 border-green-400'
      }`}>
        <div className="flex items-center">
          {poData.privacyStatus === 'private' ? (
            <Lock className="w-5 h-5 text-gray-600 mr-2" />
          ) : (
            <Globe className="w-5 h-5 text-green-600 mr-2" />
          )}
          <p className={`text-sm ${poData.privacyStatus === 'private' ? 'text-gray-700' : 'text-green-700'}`}>
            {poData.privacyStatus === 'private' 
              ? 'This PO will be private - only invited suppliers can view and bid on it.'
              : 'This PO will be public - all suppliers can view and bid on it.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">PO Title</label>
            <input
              type="text"
              name="title"
              value={poData.title}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Office Supplies Order"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Invited Suppliers
                {favoriteSuppliers.length > 0 && (
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-pink-100 text-pink-800">
                    <Heart className="w-3 h-3 mr-1" />
                    {favoriteSuppliers.length} favorites
                  </span>
                )}
              </label>
              
              {/* Filter and Quick Actions */}
              <div className="flex items-center space-x-2">
                {favoriteSuppliers.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={selectAllFavorites}
                      className="text-xs px-2 py-1 bg-pink-100 text-pink-700 rounded hover:bg-pink-200 transition-colors"
                    >
                      <Star className="w-3 h-3 inline mr-1" />
                      Select All Favorites
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                      className={`text-xs px-2 py-1 rounded transition-colors flex items-center ${
                        showFavoritesOnly
                          ? 'bg-pink-100 text-pink-700'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <Filter className="w-3 h-3 mr-1" />
                      {showFavoritesOnly ? 'Show All' : 'Favorites Only'}
                    </button>
                  </>
                )}
              </div>
            </div>
            
            <div className="max-h-40 overflow-y-auto border rounded-md p-3 space-y-2">
              {displayedSuppliers.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  {showFavoritesOnly ? 'No favorite suppliers found.' : 'No suppliers available.'}
                </p>
              ) : (
                displayedSuppliers.map((supplier) => (
                  <label key={supplier.id} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50">
                    <input
                      type="checkbox"
                      value={supplier.id}
                      checked={poData.invitedSuppliers.includes(supplier.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPoData((prev) => ({
                            ...prev,
                            invitedSuppliers: [...prev.invitedSuppliers, supplier.id],
                          }))
                        } else {
                          setPoData((prev) => ({
                            ...prev,
                            invitedSuppliers: prev.invitedSuppliers.filter((id) => id !== supplier.id),
                          }))
                        }
                      }}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                    
                    {/* Supplier Info */}
                    <div className="flex items-center space-x-2 flex-1">
                      <img
                        src={supplier.photoURL || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face'}
                        alt={supplier.name}
                        className="w-6 h-6 rounded-full object-cover"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face'
                        }}
                      />
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-1">
                          <span className="text-gray-700 text-sm font-medium">{supplier.name}</span>
                          {favoriteSuppliers.includes(supplier.id) && (
                            <Heart className="w-3 h-3 text-pink-500 fill-current" />
                          )}
                        </div>
                        {supplier.companyName && (
                          <p className="text-xs text-gray-500">{supplier.companyName}</p>
                        )}
                      </div>
                      
                      {/* Status Badge */}
                      <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${
                        supplier.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {supplier.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </label>
                ))
              )}
            </div>
            
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-gray-500">
                {showFavoritesOnly 
                  ? `Showing ${displayedSuppliers.length} favorite supplier${displayedSuppliers.length !== 1 ? 's' : ''}`
                  : `Showing ${displayedSuppliers.length} of ${suppliers.length} suppliers`}
              </p>
              <p className="text-xs text-blue-600">
                {poData.invitedSuppliers.length} selected
              </p>
            </div>
            
            <p className="text-xs text-gray-500 mt-1">
              {poData.privacyStatus === 'private' 
                ? 'Select suppliers who can view and bid on this private PO.'
                : 'Select suppliers to specifically invite (optional for public POs).'}
            </p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            name="description"
            value={poData.description}
            onChange={handleChange}
            rows={3}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
            placeholder="Details about the order..."
          ></textarea>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 flex items-center">
              <Calendar className="w-4 h-4 mr-1 text-gray-500" /> Order Date
            </label>
            <input
              type="date"
              name="date"
              value={poData.date}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 flex items-center">
              <Calendar className="w-4 h-4 mr-1 text-gray-500" /> Expected Delivery Date
            </label>
            <input
              type="date"
              name="expectedDelivery"
              value={poData.expectedDelivery}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Items Section */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <Users className="w-5 h-5 mr-2 text-purple-600" /> Items
          </h3>
          <div className="space-y-4">
            {poData.items.map((item, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <select
                  value={item.itemName}
                  onChange={(e) => {
                    const selectedItem = userItems.find((i) => i.itemName === e.target.value)
                    if (selectedItem) {
                      handleItemChange(index, "itemId", selectedItem.id)
                      handleItemChange(index, "itemName", selectedItem.itemName)
                    }
                  }}
                  className="rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select Item</option>
                  {userItems.map((i) => (
                    <option key={i.id} value={i.itemName}>
                      {i.itemName}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  placeholder="Quantity"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                  className="rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  required
                />

                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="px-3 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addItem}
            className="mt-4 inline-flex items-center px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Item
          </button>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg shadow hover:bg-blue-700 transition"
          >
            <FileText className="w-4 h-4 mr-2" /> Create PO
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreatePO