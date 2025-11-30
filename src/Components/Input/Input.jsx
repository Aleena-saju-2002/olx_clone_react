const Input = ({ input, setInput, placeholder, type = "text" }) => {
  return (
    <div className="pt-2 w-full relative">
      <input
        type={type}
        value={input || ""}
        onChange={(e) => setInput(e.target.value)}
        className="w-full border-2 border-black rounded-md p-3 pt-4 pb-2 focus:outline-none peer"
        required
      />
      <label
        className={`absolute pl-1 pr-1 left-2.5 bg-white text-sm transition-all duration-200
          ${input ? "top-0 text-sm" : "top-3 peer-focus:top-0 peer-focus:text-sm"}`}
      >
        {placeholder}
      </label>
    </div>
  );
};

export default Input;
