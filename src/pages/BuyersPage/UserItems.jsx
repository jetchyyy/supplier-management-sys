import { useState, useEffect } from "react"
import { ref, get } from "firebase/database"
import { database } from "../../../backend/firebase"
import { useAuth } from "../../context/AuthContext"

const UserItems = () => {
  const { currentUser } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchItems = async () => {
      if (!currentUser) return

      try {
        const itemsRef = ref(database, `items/${currentUser.uid}/userItems`)
        const snapshot = await get(itemsRef)

        if (snapshot.exists()) {
          const data = snapshot.val()
          const itemList = Object.keys(data).map((id) => ({
            id,
            ...data[id],
          }))
          setItems(itemList)
        } else {
          setItems([])
        }
      } catch (error) {
        console.error("Error fetching items:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchItems()
  }, [currentUser])

  if (loading) return <p>Loading items...</p>

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">My Items</h2>
      {items.length === 0 ? (
        <p>No items found.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="p-4 border rounded-lg shadow-sm bg-white"
            >
              <h3 className="font-semibold">{item.itemName}</h3>
              <p className="text-sm text-gray-600">{item.description}</p>
              <p className="text-sm">
                <span className="font-medium">Category:</span> {item.category}
              </p>
              <p className="text-sm">
                <span className="font-medium">Unit:</span> {item.unit}
              </p>
              <p className="text-sm">
                <span className="font-medium">Estimated Price:</span> ₱
                {item.estimatedPrice}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default UserItems
