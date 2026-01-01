import { Link } from 'react-router-dom';
import { FiLink } from 'react-icons/fi';

const Navbar = () => {
  return (
    <nav className="fixed w-full z-50 top-0 left-0 border-b border-white/10 bg-dark/70 backdrop-blur-md">
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-2 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-lg group-hover:scale-105 transition-transform duration-300 shadow-lg shadow-purple-500/20">
              <FiLink className="text-white text-xl" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              URLShortener
            </span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;