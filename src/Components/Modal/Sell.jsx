import { Modal, ModalBody } from "flowbite-react";
import { useEffect, useState } from "react";
import Input from "../Input/Input";
import { UserAuth } from "../Context/Auth";
import { addDoc, updateDoc, doc, collection } from "firebase/firestore";
import { fetchFromFirestore, fireStore } from "../Firebase/Firebase";
import fileUpload from "../../assets/fileUpload.svg";
import loading from "../../assets/loading.gif";
import close from "../../assets/close.svg";

const Sell = ({ toggleModalSell, status, setItems, editItem }) => {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const auth = UserAuth();
  console.log("edit_items",editItem)
  useEffect(() => {
    if (editItem) {
      setTitle(editItem.title || "");
      setCategory(editItem.category || "");
      setPrice(editItem.price || "");
      setDescription(editItem.description || "");
      setImage(null);
    } else {
      setTitle("");
      setCategory("");
      setPrice("");
      setDescription("");
      setImage(null);
    }
  }, [editItem, status]);

  const handleImageUpload = (event) => {
    if (event.target.files && event.target.files[0]) setImage(event.target.files[0]);
  };

  const readImageAsDataUrl = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file); // convert image to base64
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("enter inside the handlesubmit................>")

    if (!auth?.user) {
      alert("Please login to continue");
      return;
    }

    if (!title.trim() || !category.trim() || !price || !description.trim()) {
      alert("All fields are required");
      return;
    }
   

    if (isNaN(price) || Number(price) <= 0  || Number(price)>=1000000) {
      console.log("aleena",price)
      alert("Enter a valid price");
      return;
    }

    setSubmitting(true);

    try {
      let imageUrl = editItem?.imageUrl || "";

      // Convert image to base64 if selected
      if (image) {
        imageUrl = await readImageAsDataUrl(image);
      }

      if (editItem) {
        console.log("enter inside the editItem.....................>")
        await updateDoc(doc(fireStore, "products", editItem.id), {
          title,
          category,
          price: Number(price),
          description,
          imageUrl,
        });
        alert("Item updated successfully ");
      } else {
        await addDoc(collection(fireStore, "products"), {
          title,
          category,
          price: Number(price),
          description,
          imageUrl,
          userId: auth.user.uid,
          userName: auth.user.displayName || "Anonymous",
          createdAt: new Date(),
        });
        alert("Item added successfully ");
      }

      const updatedItems = await fetchFromFirestore();
      setItems(updatedItems);
      setImage(null);
      toggleModalSell();
    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      show={status}
      onClick={toggleModalSell}
      position="center"
      size="md"
      popup={true}
      className="bg-black"
    >
      <ModalBody className="bg-white max-h-[90vh] p-0 rounded-md" onClick={(e) => e.stopPropagation()}>
        <img
          onClick={() => {
            toggleModalSell();
            setImage(null);
          }}
          className="w-6 absolute top-6 right-8 cursor-pointer"
          src={close}
          alt="close"
        />

        <div className="p-6">
          <p className="font-bold text-lg mb-4">{editItem ? "Edit Item" : "Sell Item"}</p>

          <form onSubmit={handleSubmit}>
            <Input input={title} setInput={setTitle} placeholder="Title" />
            <Input input={category} setInput={setCategory} placeholder="Category" />
            <Input input={price} setInput={setPrice} type="number" placeholder="Price" />
            <Input input={description} setInput={setDescription} placeholder="Description" />

            {/* Image preview & upload */}
            <div className="pt-2 w-full relative">
              {(editItem && !image) || image ? (
                <div className="relative h-40 sm:h-60 w-full flex justify-center border-2 border-black rounded-md overflow-hidden">
                  <img
                    className="object-contain w-full h-full p-2"
                    src={image ? URL.createObjectURL(image) : editItem.imageUrl}
                    alt="product"
                  />
                </div>
              ) : (
                <div className="relative h-40 sm:h-60 w-full border-2 border-black rounded-md">
                  <input
                    key={image ? image.name : "new"}
                    onChange={handleImageUpload}
                    type="file"
                    className="absolute inset-0 h-full w-full opacity-0 cursor-pointer z-30"
                    required={!editItem}
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <img className="w-12" src={fileUpload} alt="" />
                    <p className="text-sm mt-2 text-center">Click to upload image (SVG, PNG, JPG)</p>
                  </div>
                </div>
              )}
            </div>

            {submitting ? (
              <div className="flex justify-center pt-4">
                <img className="w-28" src={loading} alt="loading" />
              </div>
            ) : (
              <button
                type="submit"
                className="w-full mt-5 bg-[#002f34] text-white p-3 rounded-lg"
              >
                {editItem ? "Update Item" : "Sell Item"}
              </button>
            )}
          </form>
        </div>
      </ModalBody>
    </Modal>
  );
};

export default Sell;
