export type FetchedBook = {
    titlos: string
    syngrafeas: string
    ekdotis: string
    etos: number | null
    cover_url: string | null
}

export async function fetchByISBN(isbn: string): Promise<FetchedBook | null> {
    try {
        // Try Google Books first — best Greek coverage, free, no key needed
        const gbRes = await fetch(
            `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`
        )
        const gbData = await gbRes.json()

        if (gbData.totalItems > 0) {
            const info = gbData.items[0].volumeInfo
            return {
                titlos: info.title ?? '',
                syngrafeas: info.authors?.[0] ?? '',
                ekdotis: info.publisher ?? '',
                etos: info.publishedDate ? parseInt(info.publishedDate) : null,
                cover_url:
                    info.imageLinks?.thumbnail?.replace('http://', 'https://') ??
                    info.imageLinks?.smallThumbnail?.replace('http://', 'https://') ??
                    null,
            }
        }

        // Fallback: Open Library (better for older/international titles)
        const olRes = await fetch(
            `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`
        )
        const olData = await olRes.json()
        const book = olData[`ISBN:${isbn}`]
        if (!book) return null

        return {
            titlos: book.title ?? '',
            syngrafeas: book.authors?.[0]?.name ?? '',
            ekdotis: book.publishers?.[0]?.name ?? '',
            etos: book.publish_date ? parseInt(book.publish_date) : null,
            cover_url: book.cover?.large ?? book.cover?.medium ?? null,
        }
    } catch {
        return null
    }
}
