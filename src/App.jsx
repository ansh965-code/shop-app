import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

const card = { border: "1px solid #ccc", borderRadius: 8, padding: 12 };

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem("cart")) || []);

  useEffect(() => {
    fetch("https://dummyjson.com/products?limit=12")
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((data) => setProducts(data.products))
      .catch(() => setError("Products load nahi hue"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  function addToCart(p) {
    const found = cart.find((item) => item.id === p.id);
    if (found) {
      setCart(cart.map((item) => (item.id === p.id ? { ...item, qty: item.qty + 1 } : item)));
    } else {
      setCart([...cart, { id: p.id, title: p.title, price: p.price, qty: 1 }]);
    }
  }

  function removeFromCart(id) {
    setCart(cart.filter((item) => item.id !== id));
  }

  const visible = products.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()));
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  const home = loading ? (
    <p>Loading...</p>
  ) : error ? (
    <p>{error}</p>
  ) : (
    <>
      <input
        aria-label="Search products"
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ padding: 8, marginBottom: 16, width: "100%", maxWidth: 320 }}
      />
      {visible.length === 0 && <p>Koi product nahi mila</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
        {visible.map((p) => (
          <div key={p.id} style={card}>
            <img src={p.thumbnail} alt={p.title} style={{ width: "100%" }} />
            <h3>{p.title}</h3>
            <p>${p.price}</p>
            <button onClick={() => addToCart(p)}>Add to cart</button>
          </div>
        ))}
      </div>
    </>
  );

  const cartPage = (
    <section style={card}>
      <h2>Total: ${total.toFixed(2)}</h2>
      {cart.length === 0 && <p>Cart khali hai</p>}
      {cart.map((item) => (
        <p key={item.id}>
          {item.title} x {item.qty}{" "}
          <button onClick={() => removeFromCart(item.id)}>Remove</button>
        </p>
      ))}
    </section>
  );

  return (
    <BrowserRouter>
      <main style={{ fontFamily: "system-ui", padding: 16 }}>
        <h1>My Shop</h1>
        <nav style={{ display: "flex", gap: 16, marginBottom: 16 }}>
          <Link to="/">Home</Link>
          <Link to="/cart">Cart ({count})</Link>
        </nav>
        <Routes>
          <Route path="/" element={home} />
          <Route path="/cart" element={cartPage} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}