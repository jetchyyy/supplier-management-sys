import { useState, useEffect } from 'react'
import { Users, Search, Mail, Phone, MapPin, Building, Hash, UserCheck, UserX, Eye, Heart } from 'lucide-react'
import { ref, get, set, remove } from 'firebase/database'
import { database } from '../../../backend/firebase'
import { useAuth } from '../../context/AuthContext'

const ManageSuppliers = () => {
  const { currentUser } = useAuth()
  const [suppliers, setSuppliers] = useState([])
  const [favoriteSuppliers, setFavoriteSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all') // all, active, inactive, favorites

  // Fetch suppliers and favorite suppliers from Firebase
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        // Fetch all suppliers
        const usersRef = ref(database, 'users')
        const usersSnapshot = await get(usersRef)
        
        if (usersSnapshot.exists()) {
          const users = usersSnapshot.val()
          const supplierData = Object.values(users).filter(user => user.role === 'supplier')
          setSuppliers(supplierData)
        } else {
          setSuppliers([])
        }

        // Fetch current user's favorite suppliers
        if (currentUser) {
          const favoritesRef = ref(database, `favoriteSuppliers/${currentUser.uid}`)
          const favoritesSnapshot = await get(favoritesRef)
          
          if (favoritesSnapshot.exists()) {
            const favorites = favoritesSnapshot.val()
            setFavoriteSuppliers(Object.keys(favorites))
          } else {
            setFavoriteSuppliers([])
          }
        }
        
      } catch (error) {
        console.error('Error fetching data:', error)
        setSuppliers([])
        setFavoriteSuppliers([])
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [currentUser])

  // Filter suppliers based on search term and status
  const filteredSuppliers = suppliers.filter(supplier => {
    const matchesSearch = 
      supplier.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.companyName?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = 
      filterStatus === 'all' || 
      (filterStatus === 'active' && supplier.isActive) ||
      (filterStatus === 'inactive' && !supplier.isActive) ||
      (filterStatus === 'favorites' && favoriteSuppliers.includes(supplier.uid))

    return matchesSearch && matchesStatus
  })

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const toggleFavoriteSupplier = async (supplier) => {
    if (!currentUser) return

    try {
      const isFavorite = favoriteSuppliers.includes(supplier.uid)
      const favoriteRef = ref(database, `favoriteSuppliers/${currentUser.uid}/${supplier.uid}`)

      if (isFavorite) {
        // Remove from favorites
        await remove(favoriteRef)
        setFavoriteSuppliers(prev => prev.filter(id => id !== supplier.uid))
        console.log(`Removed ${supplier.displayName} from favorites`)
      } else {
        // Add to favorites
        const favoriteData = {
          addedAt: Date.now(),
          supplierName: supplier.displayName,
          supplierEmail: supplier.email
        }
        await set(favoriteRef, favoriteData)
        setFavoriteSuppliers(prev => [...prev, supplier.uid])
        console.log(`Added ${supplier.displayName} to favorites`)
      }
      
    } catch (error) {
      console.error('Error updating favorite status:', error)
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-100 p-2 rounded-lg">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Manage Suppliers</h1>
            <p className="text-gray-600">View and manage all registered suppliers</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="bg-blue-100 p-2 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Suppliers</p>
              <p className="text-2xl font-bold text-gray-900">{suppliers.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="bg-green-100 p-2 rounded-lg">
              <UserCheck className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Suppliers</p>
              <p className="text-2xl font-bold text-gray-900">
                {suppliers.filter(s => s.isActive).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="bg-pink-100 p-2 rounded-lg">
              <Heart className="w-6 h-6 text-pink-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Favorite Suppliers</p>
              <p className="text-2xl font-bold text-gray-900">
                {favoriteSuppliers.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search suppliers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full md:w-80"
            />
          </div>

          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Status:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="favorites">Favorites</option>
            </select>
          </div>
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {filteredSuppliers.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No suppliers found</h3>
            <p className="text-gray-600">
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'No suppliers have registered yet'
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Supplier
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact Info
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Company Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Joined
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.uid} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img
                          className="h-10 w-10 rounded-full object-cover"
                          src={supplier.photoURL || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face'}
                          alt={supplier.displayName}
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face'
                          }}
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {supplier.displayName}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {supplier.uid.slice(-8)}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-gray-900">
                          <Mail className="w-4 h-4 mr-2 text-gray-400" />
                          {supplier.email}
                        </div>
                        {supplier.contactNumber && (
                          <div className="flex items-center text-sm text-gray-500">
                            <Phone className="w-4 h-4 mr-2 text-gray-400" />
                            {supplier.contactNumber}
                          </div>
                        )}
                        {supplier.address && (
                          <div className="flex items-center text-sm text-gray-500">
                            <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                            {supplier.address}
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        {supplier.companyName && (
                          <div className="flex items-center text-sm text-gray-900">
                            <Building className="w-4 h-4 mr-2 text-gray-400" />
                            {supplier.companyName}
                          </div>
                        )}
                        {supplier.tin && (
                          <div className="flex items-center text-sm text-gray-500">
                            <Hash className="w-4 h-4 mr-2 text-gray-400" />
                            TIN: {supplier.tin}
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        supplier.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {supplier.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(supplier.createdAt)}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => toggleFavoriteSupplier(supplier)}
                          className={`flex items-center space-x-1 px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                            favoriteSuppliers.includes(supplier.uid)
                              ? 'bg-pink-100 text-pink-700 hover:bg-pink-200'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {favoriteSuppliers.includes(supplier.uid) ? (
                            <Heart className="w-4 h-4 fill-current" />
                          ) : (
                            <Heart className="w-4 h-4" />
                          )}
                          <span>
                            {favoriteSuppliers.includes(supplier.uid) ? 'Favorited' : 'Add Favorite'}
                          </span>
                        </button>
                        <button className="p-1 text-gray-400 hover:text-blue-600 transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Results Summary */}
      {filteredSuppliers.length > 0 && (
        <div className="text-sm text-gray-600 text-center">
          Showing {filteredSuppliers.length} of {suppliers.length} suppliers
        </div>
      )}
    </div>
  )
}

export default ManageSuppliers