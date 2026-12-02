import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import useDebounce from "../hooks/useDebounce";

function SearchBox() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";

  // The box always starts empty. The active search is shown on the products page
  const [text, setText] = useState("");
  const debouncedText = useDebounce(text, 300); // updates 300ms after typing stops

  // Writes the search text to the URL. The other filters (category, sort, price) stay
  const applySearch = (value) => {
    const params = new URLSearchParams(searchParams);
    params.set("search", value);
    setSearchParams(params, { replace: true });
  };

  // Live search: apply the text 300ms after the user stops typing.
  // An empty box never changes the search (the box is empty after Enter too)
  useEffect(() => {
    const value = debouncedText.trim();
    if (!value || value === urlSearch) return;
    applySearch(value);
    // Run only when the debounced text changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedText]);

  // Enter key and the button: search right away, then empty the box
  const handleSubmit = (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;

    applySearch(value);
    setText("");
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex-1 max-w-xl flex items-stretch bg-page rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary"
    >
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search your products"
        aria-label="Search products"
        className="flex-1 min-w-0 px-4 py-2.5 bg-transparent outline-none"
      />

      <button
        type="submit"
        aria-label="Search"
        className="px-4 flex items-center justify-center bg-primary hover:bg-primary-dark text-dark transition"
      >
        <Search size={18} />
      </button>
    </form>
  );
}

export default SearchBox;