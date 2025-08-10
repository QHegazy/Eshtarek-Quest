import { Link } from "react-router";

export default function Navbar() {
  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="text-xl font-bold">
              Eshtarek
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              to="/"
              className="hover:bg-blue-700 px-3 py-2 rounded-md transition-colors"
            >
              Home
            </Link>
            <Link
              to="/about"
              className="hover:bg-blue-700 px-3 py-2 rounded-md transition-colors"
            >
              About
            </Link>
            <Link
              to="/contact"
              className="hover:bg-blue-700 px-3 py-2 rounded-md transition-colors"
            >
              Contact
            </Link>
            <div className="flex items-center space-x-2 ml-4">
              <Link
                to="/login"
                className="hover:bg-blue-700 px-3 py-2 rounded-md transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-blue-800 hover:bg-blue-900 px-4 py-2 rounded-md transition-colors font-medium"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
