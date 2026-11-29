import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { digitalCollection } from '../data/digitalCollection.js';
import { apiRequest } from '../api.js';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function DigitalLibraryPage() {
  const { addBook, removeBook, hasBook } = useReadingList();
  const [ratings, setRatings] = useState({});
  useEffect(() => {
    const slugs = digitalCollection.map((book) => book.slug).join(',');
    apiRequest(`/digital-library/reviews?slugs=${encodeURIComponent(slugs)}`)
      .then((items) => setRatings(Object.fromEntries(items.map((item) => [item.bookSlug, item]))))
      .catch(() => {});
  }, []);
  return <section className="digital-library-page">
    <Link to="/" className="back-link">← BACK TO THE CATALOG</Link>
    <div className="digital-library-intro">
      <span className="eyebrow">READ HERE · KEEP A COPY</span>
      <h1>The reading<br /><em>room.</em></h1>
      <p>A small, carefully sourced digital shelf. Open supported classics right here, or visit the author and publisher for the licensed editions.</p>
    </div>
    <div className="digital-book-grid">
      {digitalCollection.map((book) => {
        const savedBook = { id: `digital:${book.slug}`, slug: book.slug, title: book.title, author: book.author, genre: { name: book.genre }, publishedYear: book.year };
        const saved = hasBook(savedBook.id);
        return <article className="digital-book-card" key={book.slug}>
        <div className="digital-book-cover" data-tone={Math.abs(book.title.charCodeAt(0) % 5)}><span>STACKS ✳</span><strong>{book.title}</strong><small>{book.author}</small></div>
        <div className="digital-book-copy"><span className="eyebrow">{book.genre} · {book.year}</span><h2><Link to={`/digital/${book.slug}`}>{book.title}</Link></h2><p className="digital-author">{book.author}</p>
          <Link className="digital-rating" to={`/digital/${book.slug}`} aria-label={`See reviews for ${book.title}`}><span aria-hidden="true">{ratings[book.slug]?.averageRating ? '★'.repeat(Math.round(ratings[book.slug].averageRating)) : '☆☆☆☆☆'}</span> {ratings[book.slug]?.averageRating ? `${ratings[book.slug].averageRating.toFixed(1)} · ${ratings[book.slug].reviewCount} ${ratings[book.slug].reviewCount === 1 ? 'rating' : 'ratings'}` : 'Be the first to rate'} <span>Reviews →</span></Link>
          <p className="digital-license"><strong>{book.license}</strong><br />{book.rights}</p>
          <div className="digital-actions">{book.reader ? <><Link className="button-dark" to={`/read/${book.slug}`}>Read in Stacks <span>→</span></Link><a className="text-link" href={`${(import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')}/digital-library/${book.slug}/download`}>Download text <span>↓</span></a></> : <><a className="button-dark" href={book.readerUrl} target="_blank" rel="noreferrer">Read online <span>↗</span></a><a className="text-link" href={book.source} target="_blank" rel="noreferrer">Official downloads <span>↗</span></a></>}<button type="button" className={`digital-save-button ${saved ? 'saved' : ''}`} aria-pressed={saved} onClick={() => saved ? removeBook(savedBook.id) : addBook(savedBook)}>{saved ? '✓ Saved' : '+ Save'}</button></div>
          <Link className="text-link digital-review-link" to={`/digital/${book.slug}`}>Reader reviews and details →</Link>
          <a className="source-note" href={book.source} target="_blank" rel="noreferrer">Edition and rights source ↗</a>
          {book.standardEbooksSource && <a className="source-note" href={book.standardEbooksSource} target="_blank" rel="noreferrer">Standard Ebooks edition ↗</a>}
        </div>
      </article>;
      })}
    </div>
    <p className="digital-library-note">Project Gutenberg editions are marked public domain in the United States; copyright terms may differ by country. The Creative Commons titles are licensed for noncommercial sharing under their stated terms.</p>
  </section>;
}
