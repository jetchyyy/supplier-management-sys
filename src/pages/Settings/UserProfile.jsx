// src/pages/Settings/UserProfile.jsx
import { useState, useEffect } from "react"
import { useAuth } from "../../context/AuthContext"
import { database } from "../../../backend/firebase"
import { ref, get, update } from "firebase/database"

const UserProfile = () => {
  const { currentUser } = useAuth()
  const [formData, setFormData] = useState({
    tin: "",
    companyName: "",
    address: "",
    contactNumber: ""
  })
  const [userInfo, setUserInfo] = useState(null) // read-only fields
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState("")

  // Load user info from users node
  useEffect(() => {
    const fetchUser = async () => {
      if (!currentUser) return
      const userRef = ref(database, `users/${currentUser.uid}`)
      const snapshot = await get(userRef)
      if (snapshot.exists()) {
        const data = snapshot.val()
        setUserInfo({
          displayName: data.displayName,
          email: data.email,
          role: data.role,
          uid: data.uid
        })

        // If the user already has company details, load them into the form
        setFormData({
          tin: data.tin || "",
          companyName: data.companyName || "",
          address: data.address || "",
          contactNumber: data.contactNumber || ""
        })
      }
    }
    fetchUser()
  }, [currentUser])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!currentUser) return
    setLoading(true)
    try {
      const userRef = ref(database, `users/${currentUser.uid}`)
      await update(userRef, {
        ...formData,
        updatedAt: Date.now()
      })
      setSuccess("Profile updated successfully!")
      setTimeout(() => setSuccess(""), 3000)
    } catch (error) {
      console.error("Error saving profile:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto mt-10 bg-white shadow-md rounded-lg p-6">
      <h2 className="text-xl font-bold mb-4">User Profile</h2>

      {/* Display read-only info */}
      {userInfo && (
        <div className="mb-6 space-y-2 border-b pb-4">
          <p><span className="font-medium">Name:</span> {userInfo.displayName}</p>
          <p><span className="font-medium">Email:</span> {userInfo.email}</p>
          <p><span className="font-medium">Role:</span> {userInfo.role}</p>
          <p><span className="font-medium">UID:</span> {userInfo.uid}</p>
        </div>
      )}

      {success && <p className="text-green-600 mb-4">{success}</p>}

      {/* Editable form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">TIN</label>
          <input
            type="text"
            name="tin"
            value={formData.tin}
            onChange={handleChange}
            className="mt-1 w-full border rounded-md p-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Company Name</label>
          <input
            type="text"
            name="companyName"
            value={formData.companyName}
            onChange={handleChange}
            className="mt-1 w-full border rounded-md p-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="mt-1 w-full border rounded-md p-2"
            rows={3}
          ></textarea>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Contact Number</label>
          <input
            type="text"
            name="contactNumber"
            value={formData.contactNumber}
            onChange={handleChange}
            className="mt-1 w-full border rounded-md p-2"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          {loading ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  )
}

export default UserProfile
