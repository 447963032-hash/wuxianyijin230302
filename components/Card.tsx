'use client';

import Link from 'next/link';
import { ReactNode } from 'react';

interface CardProps {
  title: string;
  description: string;
  href: string;
  icon?: ReactNode;
}

export default function Card({ title, description, href, icon }: CardProps) {
  return (
    <Link
      href={href}
      className="group block p-6 bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-200 border border-gray-200 hover:border-blue-400"
    >
      <div className="flex items-start">
        {icon && (
          <div className="flex-shrink-0 mr-4 text-blue-500 group-hover:text-blue-600">
            {icon}
          </div>
        )}
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
            {title}
          </h3>
          <p className="mt-2 text-gray-600">
            {description}
          </p>
        </div>
        <div className="flex-shrink-0 ml-4">
          <svg
            className="h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      </div>
    </Link>
  );
}
