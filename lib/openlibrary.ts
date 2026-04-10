export async function fetchByISBN(isbn: string) {
    const res = await fetch(
        `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`
    )
    const data = await res.json()
    const book = data[`ISBN:${isbn}`]
    if (!book) return null
    return {
        titlos: book.title ?? '',
        syngrafeas: book.authors?.[0]?.name ?? '',
        ekdotis: book.publishers?.[0]?.name ?? '',
        etos: book.publish_date ? parseInt(book.publish_date) : null,
        cover_url: book.cover?.large ?? book.cover?.medium ?? null,
    }
}
