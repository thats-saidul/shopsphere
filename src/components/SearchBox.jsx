import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import useDebounce from "../hooks/useDebounce";

function SearchBox() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";

  const [text, setText] = useState(urlSearch); // what the user sees while typing
  const debouncedText = useDebounce(text, 300); // updates 300ms after typing stops

  // When the debounced text changes, write it to the URL
  useEffect(() => {
    if (debouncedText === urlSearch) return; // already the same, nothing to do

    // Copy the existing params (category, sort, price) and only change search
    const params = new URLSearchParams(searchParams);
    if (debouncedText) {
      params.set("search", debouncedText);
    } else {
      params.delete("search");
    }
    setSearchParams(params, { replace: true });
  }, [debouncedText, urlSearch, searchParams, setSearchParams]);

  return (
    <div className="flex-1 max-w-xl flex items-center gap-2 bg-page rounded-lg px-3 focus-within:ring-2 focus-within:ring-primary">
      <Search size={18} className="text-muted" />
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search products..."
        className="w-full py-2.5 bg-transparent outline-none"
      />
    </div>
  );
}

export default SearchBox;