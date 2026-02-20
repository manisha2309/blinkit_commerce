// // frontend/src/pages/Home.js
// import React, { useState, useEffect } from 'react';
// import ProductCard from '../components/ProductCard';
// import { api } from '../services/api';

// const Home = ({ sessionId, navigateTo, setCartCount }) => {
//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetchProducts();
//     fetchCartCount();
//   }, [sessionId]);

//   const fetchProducts = async () => {
//     try {
//       const response = await api.getProducts();
//       setProducts(response.data);
//       setLoading(false);
//     } catch (error) {
//       console.error('Error fetching products:', error);
//       setLoading(false);
//     }
//   };

//   const fetchCartCount = async () => {
//     if (!sessionId) return;
//     try {
//       const response = await api.getCartItems(sessionId);
//       const totalItems = response.data.reduce((sum, item) => sum + item.quantity, 0);
//       setCartCount(totalItems);
//     } catch (error) {
//       console.error('Error fetching cart count:', error);
//     }
//   };

//   const handleAddToCart = async (productId) => {
//     try {
//       await api.addToCart(sessionId, productId, 1);
//       fetchCartCount();
//       alert('Item added to cart!');
//     } catch (error) {
//       console.error('Error adding to cart:', error);
//       alert('Failed to add item to cart');
//     }
//   };

//   if (loading) {
//     return <div className="loading">Loading products...</div>;
//   }

//   return (
//     <div className="home">
//       <div className="hero">
//         <h2>Fresh groceries delivered in 10 minutes!</h2>
//         <p>Order now and get instant delivery</p>
//       </div>
      
//       <div className="products-grid">
//         {products.map(product => (
//           <ProductCard 
//             key={product.id} 
//             product={product} 
//             onAddToCart={handleAddToCart}
//           />
//         ))}
//       </div>
//     </div>
//   );
// };

// export default Home;

// frontend/src/pages/Home.js
import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { api } from '../services/api';

const Home = ({ sessionId, navigateTo, setCartCount }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
    fetchCartCount();
  }, [sessionId]);

  const fetchProducts = async () => {
    try {
      // Try API first
      const response = await api.getProducts();
      setProducts(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching products from API, using database fallback:', error);
      
      // Fallback: Use products from your database structure
      const fallbackProducts = [
        {
          id: 1,
          name: 'Milk (1L)',
          price: 52.00,
          category: 'Dairy',
          stock: 50,
          image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200&h=200&fit=crop'
        },
        {
          id: 2,
          name: 'Bread',
          price: 25.00,
          category: 'Bakery',
          stock: 30,
          image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=200&fit=crop'
        },
        {
          id: 3,
          name: 'Eggs (12 pcs)',
          price: 84.00,
          category: 'Dairy',
          stock: 25,
          image: 'https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?w=200&h=200&fit=crop'
        },
        {
          id: 4,
          name: 'Bananas (1 kg)',
          price: 48.00,
          category: 'Fruits',
          stock: 40,
          image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200&h=200&fit=crop'
        },
        {
          id: 5,
          name: 'Rice (1 kg)',
          price: 65.00,
          category: 'Grains',
          stock: 35,
          image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200&h=200&fit=crop'
        },
        {
          id: 6,
          name: 'Tomatoes (500g)',
          price: 32.00,
          category: 'Vegetables',
          stock: 45,
          image: 'https://images.unsplash.com/photo-1546470427-e5ac26d84ad8?w=200&h=200&fit=crop'
        },
        {
          id: 7,
          name: 'Onions (1 kg)',
          price: 28.00,
          category: 'Vegetables',
          stock: 38,
          image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200&h=200&fit=crop'
        },
        {
          id: 8,
          name: 'Chicken (500g)',
          price: 145.00,
          category: 'Meat',
          stock: 20,
          image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&h=200&fit=crop'
        },
        {
          id: 9,
          name: 'Apple (1 kg)',
          price: 120.00,
          category: 'Fruits',
          stock: 30,
          image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=200&h=200&fit=crop'
        },
        {
          id: 10,
          name: 'Potato (1 kg)',
          price: 24.00,
          category: 'Vegetables',
          stock: 50,
          image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200&h=200&fit=crop'
        }
      ];
      
      setProducts(fallbackProducts);
      setLoading(false);
    }
  };

  const fetchCartCount = async () => {
    if (!sessionId) return;
    try {
      const response = await api.getCartItems(sessionId);
      const totalItems = response.data.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(totalItems);
    } catch (error) {
      console.error('Error fetching cart count:', error);
      setCartCount(0);
    }
  };

  const handleAddToCart = async (productId) => {
    try {
      await api.addToCart(sessionId, productId, 1);
      fetchCartCount();
      alert('Item added to cart!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add item to cart. Please check if backend is running.');
    }
  };

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  return (
    <div className="home">
      <div className="hero">
        <h2>Fresh groceries delivered in 10 minutes!</h2>
        <p>Order now and get instant delivery</p>
      </div>
      
      <div className="products-grid">
        {products.map(product => (
          <ProductCard 
            key={product.id} 
            product={product} 
            onAddToCart={handleAddToCart}
          />
        ))}
      </div>
    </div>
  );
};

export default Home;