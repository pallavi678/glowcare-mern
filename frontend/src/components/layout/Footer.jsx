import { Link } from 'react-router-dom';
import { FiInstagram, FiFacebook, FiTwitter, FiMail } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                <span className="text-white font-display font-bold">G</span>
              </div>
              <span className="font-display text-xl font-bold text-white">GlowCare</span>
            </div>
            <p className="text-sm text-gray-400 mb-4">
              Premium skincare curated for radiant, healthy skin. Science-backed products from trusted brands.
            </p>
            <div className="flex gap-3">
              <a href="#" className="p-2 bg-gray-800 rounded-full hover:bg-primary-500 transition-colors">
                <FiInstagram className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-gray-800 rounded-full hover:bg-primary-500 transition-colors">
                <FiFacebook className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-gray-800 rounded-full hover:bg-primary-500 transition-colors">
                <FiTwitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/products" className="hover:text-primary-400 transition-colors">All Products</Link></li>
              <li><Link to="/categories" className="hover:text-primary-400 transition-colors">Categories</Link></li>
              <li><Link to="/brands" className="hover:text-primary-400 transition-colors">Brands</Link></li>
              <li><Link to="/products?featured=true" className="hover:text-primary-400 transition-colors">Featured</Link></li>
              <li><Link to="/products?newArrival=true" className="hover:text-primary-400 transition-colors">New Arrivals</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Account</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/profile" className="hover:text-primary-400 transition-colors">My Profile</Link></li>
              <li><Link to="/orders" className="hover:text-primary-400 transition-colors">Order History</Link></li>
              <li><Link to="/wishlist" className="hover:text-primary-400 transition-colors">Wishlist</Link></li>
              <li><Link to="/cart" className="hover:text-primary-400 transition-colors">Cart</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <FiMail className="w-4 h-4" />
                support@glowcare.com
              </li>
              <li>Mon - Sat: 9AM - 6PM IST</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} GlowCare. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy" className="hover:text-primary-400">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-primary-400">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
