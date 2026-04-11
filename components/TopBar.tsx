import Link from 'next/link'
import Image from 'next/image'
import HamburgerMenu from './HamburgerMenu'

type Props = {
    title: string
    backHref?: string
}

export default function TopBar({ title, backHref }: Props) {
    return (
        <div className="sticky top-0 bg-white border-b border-gray-100 z-40 px-4 pt-10 pb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
                {backHref && (
                    <Link href={backHref} className="flex-shrink-0">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <path d="M13 4L7 10l6 6" stroke="#374151" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                    </Link>
                )}
                <Image src="/logo.svg" alt="Βιβλιοθήκη" width={40} height={40} className="flex-shrink-0" />
                <h1 className="text-lg font-medium truncate">{title}</h1>
            </div>
            <HamburgerMenu />
        </div>
    )
}
