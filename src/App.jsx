import {BrowserRouter,Routes,Route,useLocation,} from "react-router-dom";
import { useEffect } from "react";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Checkout from "./pages/Checkout.jsx";
import Home from "./pages/Home.jsx";
import Vegetables from "./pages/Vegetables.jsx";
import Fruits from "./pages/Fruits.jsx";
import Cart from "./pages/Cart.jsx";
import Login from "./pages/Login.jsx";
import SearchResults from "./pages/SearchResults.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import AddProduct from "./pages/AddProduct.jsx";
import NotFound from "./pages/NotFound.jsx";
import Profile from "./pages/Profile.jsx";
import Orders from "./pages/Orders.jsx";
import Favourites from "./pages/Favourites.jsx";
import { CartProvider } from "./context/CartContext.jsx";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <ScrollToTop />

        <div className="app-layout">
          <Header />

          <Routes>
            {/* Welcome / Login */}
            <Route path="/" element={<Login />} />

            {/* Guest browsing and shopping */}
            <Route path="/home" element={<Home />} />
            <Route path="/vegetables" element={<Vegetables />} />
            <Route path="/fruits" element={<Fruits />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/favourites" element={<Favourites />} />

            {/* Authentication */}
            <Route path="/login" element={<Login />} />

            {/* Existing pages */}
            <Route path="/add-product" element={<AddProduct />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/checkout" element={<Checkout />} />

            {/* Unknown route */}
            <Route path="*" element={<NotFound />} />
          </Routes>

          <Footer />
        </div>
      </CartProvider>
    </BrowserRouter>
  );
}
