import Link from 'next/link'
import Image from 'next/image'
import { Book } from '@/lib/supabase'

export default function BookCard({ book }: { book: Book }) {
    return (
        <Link
            href={`/books/${book.id}`}
            className="flex gap-3 items-center py-3 border-b border-gray-100 active:bg-gray-50 px-4"
        >
            {book.cover_url ? (
                <Image
                    src={book.cover_url}
                    alt={book.titlos}
                    width={40}
                    height={56}
                    className="object-cover rounded flex-shrink-0 bg-gray-100"
                />
            ) : (
                <div className="w-10 h-14 rounded flex-shrink-0 bg-violet-100 flex items-center justify-center text-violet-600 text-xs font-medium select-none">
                    {book.titlos.slice(0, 2).toUpperCase()}
                </div>
            )}
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{book.titlos}</p>
                {book.syngrafeas && (
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{book.syngrafeas}</p>
                )}
                <div className="flex gap-1.5 mt-1 flex-wrap">
                    {book.kategoria && (
                        <span className="text-xs bg-violet-50 text-violet-700 px-2 py-0.5 rounded-full">
              {book.kategoria}
            </span>
                    )}
                    {book.vivliothiki_onoma && (
                        <span className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">
              {book.vivliothiki_onoma}
            </span>
                    )}
                </div>
            </div>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="flex-shrink-0 text-gray-300">
                <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        </Link>
    )
}
