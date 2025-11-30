import Navbar from "../Navbar/Navbar";
import { doc, deleteDoc } from "firebase/firestore";
import { fireStore } from "../Firebase/Firebase";
import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useContext } from "react";
import { ItemsContext } from "../Context/Item";
import Login from "../Modal/Login";
import Sell from "../Modal/Sell";
import { UserAuth } from "../Context/Auth";


const Details = () => {
  const location = useLocation();
  const { item } = location.state || {};
  const navigate = useNavigate();
  const auth = UserAuth();

  const [openModal, setModal] = useState(false);
  const [openModalSell, setModalSell] = useState(false);
  const [editItem, setEditItem] = useState(item); 

  const itemsCtx = useContext(ItemsContext);

  useEffect(() => {
    if (!itemsCtx?.items || !item?.id) return;

    const updatedProduct = itemsCtx.items.find((i) => i.id === item.id);
    if (updatedProduct) {
      setEditItem(updatedProduct);
    }

  }, [itemsCtx.items, item.id]);

  const toggleModal = () => setModal(!openModal);

  const toggleModalSell = () => {
    setModalSell(!openModalSell);
  };

  const handleDelete = async () => {
    if (auth.user?.uid !== editItem.userId) {
      alert("You are not allowed to delete this item!");
      return;
    }

    if (!window.confirm("Are you sure?")) return;

    try {
      await deleteDoc(doc(fireStore, "products", editItem.id));
      alert("Item deleted successfully!");
      navigate("/");
    } catch (err) {
      console.error(err);
      alert("Failed to delete product!");
    }
  };

  const handleEdit = () => {
    if (auth.user?.uid !== editItem.userId) {
      alert("You cannot edit this item!");
      return;
    }

    setModalSell(true);
  };

  if (!editItem) {
    return <p className="text-center p-10">No item found. Please go back.</p>;
  }

  return (
    <div>
      <Navbar toggleModalSell={toggleModalSell} toggleModal={toggleModal} />
      <Login toggleModal={toggleModal} status={openModal} />

      <div className="p-10 grid md:grid-cols-2 gap-6">
        <img
          className="rounded-md object-cover h-96"
          src={editItem.imageUrl}
          alt="item"
        />

        <div>
          <p className="text-xl font-bold mt-2">{editItem.title}</p>
          <p className="text-lg">{editItem.category}</p>
          <p className="mt-3">{editItem.description}</p>
          <p className="text-2xl font-bold">₹ {editItem.price}</p>

          <div className="flex justify-between mt-5">
            <p className="font-bold">Seller: {editItem.userName}</p>
            <p>
              {editItem.createdAt
                ? new Date(editItem.createdAt.seconds * 1000).toLocaleString()
                : "No date"}
            </p>
          </div>

          {auth.user?.uid === editItem.userId && (
            <div className="flex gap-3 mt-6">
              <button
           style={{ backgroundColor: "rgb(0, 47, 52)" }}
                className="px-5 py-2 text-white rounded-md"
                onClick={handleEdit}
            >   
                Edit
                  </button>
              <button
              style={{ backgroundColor: "rgb(0, 47, 52)" }}
                className="px-5 py-2 bg-red-600 text-white rounded-md"
                onClick={handleDelete}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <Sell
        setItems={itemsCtx.setItems}
        toggleModalSell={toggleModalSell}
        status={openModalSell}
        editItem={editItem}
      />
    </div>
  );
};

export default Details;
