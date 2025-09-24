import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from './Button';

const Navbar: React.FC = () => {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  return (
    <nav className="bg-gradient-to-r from-blue-700 to-blue-900 p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/projects" className="text-white text-3xl font-extrabold tracking-tight">
          SvaraAI
        </Link>
        <div className="flex items-center space-x-6">
          <Link href="/projects" className="text-white text-lg font-medium hover:text-blue-200 transition-colors duration-200">
            Projects
          </Link>
          <Link href="/dashboard" className="text-white text-lg font-medium hover:text-blue-200 transition-colors duration-200">
            Dashboard
          </Link>
          <Button onClick={handleLogout} variant="secondary" className="bg-white text-blue-800 hover:bg-gray-100 px-5 py-2 rounded-lg shadow-md transition-all duration-200">
            Logout
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
