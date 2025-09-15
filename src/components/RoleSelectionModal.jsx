import { useState } from 'react'
import { X, ShoppingCart, Truck, Building, Crown } from 'lucide-react'
import { useNavigate } from "react-router-dom"

const RoleSelectionModal = ({ isOpen, onClose, onRoleSelect, userEmail }) => {
  const [selectedRole, setSelectedRole] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()

  const roles = [
    {
      id: 'buyer',
      name: 'Buyer',
      description: 'Create purchase orders, invite suppliers, and manage procurement processes',
      icon: ShoppingCart,
      color: 'bg-blue-500',
      features: [
        'Create and manage purchase orders',
        'Invite suppliers to bid',
        'Compare quotes and pricing',
        'Manage vendor relationships'
      ]
    },
    {
      id: 'supplier',
      name: 'Supplier',
      description: 'Receive purchase orders, submit quotes, and fulfill buyer requirements',
      icon: Truck,
      color: 'bg-green-500',
      features: [
        'Receive purchase order invitations',
        'Submit competitive quotes',
        'Manage product catalogs',
        'Track order fulfillment'
      ]
    }
  ]


  // ...
const handleRoleSelection = async () => {
  if (!selectedRole) return
  setIsSubmitting(true)

  try {
    await onRoleSelect(selectedRole)  // saves role to DB + context
    navigate(`/${selectedRole}/dashboard`)  // ✅ redirect correctly
  } catch (error) {
    console.error("Error selecting role:", error)
  } finally {
    setIsSubmitting(false)
  }
}

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !isSubmitting) {
      onClose()
    }
  }

  if (!isOpen) return null

  

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={handleOverlayClick}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Choose Your Role</h2>
              <p className="text-gray-600 mt-1">
                Select the role that best describes your business to get started
              </p>
              {userEmail && (
                <p className="text-sm text-blue-600 mt-2 font-medium">
                  Account: {userEmail}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Role Options */}
        <div className="p-6">
          <div className="grid gap-6 md:grid-cols-2">
            {roles.map((role) => {
              const IconComponent = role.icon
              const isSelected = selectedRole === role.id
              
              return (
                <button
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  disabled={isSubmitting}
                  className={`w-full p-6 rounded-xl border-2 text-left transition-all duration-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50 shadow-lg ring-2 ring-blue-200'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`${role.color} p-4 rounded-lg flex-shrink-0 shadow-md`}>
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">
                          {role.name}
                        </h3>
                        <div className="flex-shrink-0 ml-4">
                          <div className={`w-6 h-6 rounded-full border-2 ${
                            isSelected
                              ? 'border-blue-500 bg-blue-500'
                              : 'border-gray-300'
                          } flex items-center justify-center`}>
                            {isSelected && (
                              <div className="w-3 h-3 bg-white rounded-full"></div>
                            )}
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm mb-4">
                        {role.description}
                      </p>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-gray-700 uppercase tracking-wide">
                          Key Features:
                        </p>
                        <ul className="space-y-1">
                          {role.features.map((feature, index) => (
                            <li key={index} className="text-xs text-gray-600 flex items-center">
                              <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-2 flex-shrink-0"></div>
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              {selectedRole ? (
                <span className="text-green-600 font-medium">
                  ✓ Role selected: {roles.find(r => r.id === selectedRole)?.name}
                </span>
              ) : (
                'Please select a role to continue'
              )}
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                disabled={isSubmitting}
                className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleRoleSelection}
                disabled={!selectedRole || isSubmitting}
                className={`px-8 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium transition-all duration-200 ${
                  selectedRole && !isSubmitting
                    ? 'hover:from-blue-700 hover:to-purple-700 hover:shadow-lg transform hover:-translate-y-0.5'
                    : 'opacity-50 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Setting up account...
                  </div>
                ) : (
                  'Continue'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RoleSelectionModal