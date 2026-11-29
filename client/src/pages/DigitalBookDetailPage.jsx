import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { digitalCollection } from '../data/digitalCollection.js';

export default function DigitalBookDetailPage() {
  const { slug } = useParams();
  const location = useLocation();
  const book = digitalCollection.find((item) => item.slug === slug);
  const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
  const [data, setData] = useState({ reviews: [], averageRating: null, reviewCount: 0 });
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    let active = true;
    setStatus('loading');
    apiRequest(`/digital-library/${encodeURIComponent(slug)}/reviews`)
      .then((result) => { if (active) { setData(result); setStatus('ready'); } })
      .catch((cause) => { if (active) { setError(cause.message); setStatus('error'); } });
    return () => { active = false; };
  }, [slug]);

  async function submit(event) {
    event.preventDefault();
    setError(''); setSavedMessage('');
    setStatus('saving');
    try {
      await apiRequest(`/digital-library/${encodeURIComponent(slug)}/reviews`, {
        method: 'POST', token, body: { rating, comment: comment.trim() || undefined },
      });
      setSavedMessage('Your review is on the shelf. Thanks for sharing!');
      setData(await apiRequest(`/digital-library/${encodeURIComponent(slug)}/reviews`));
      setRating(0); setComment('');
      setStatus('ready');
    } catch (cause) { setError(cause.message || 'Could not save your review.'); setStatus('ready'); }
  }

  if (!book) return <div className="state-panel"><h1>That title isn’t on this shelf.</h1><Link to="/" className="text-link">Back to the catalog →</Link></div>;
  return <section className="digital-detail-page">
    <Link to="/" className="back-link">← BACK TO THE CATALOG</Link>
    <div className="digital-detail-heading"><span className="eyebrow">{book.genre} · {book.year}</span><h1>{book.title}</h1><p>by {book.author}</p>
      <div className="digital-rating-large"><span aria-hidden="true">{data.averageRating ? '★'.repeat(Math.round(data.averageRating)) + '☆'.repeat(5 - Math.round(data.averageRating)) : '☆☆☆☆☆'}</span><strong>{data.averageRating ? data.averageRating.toFixed(1) : 'Not rated yet'}</strong><small>{data.reviewCount} {data.reviewCount === 1 ? 'review' : 'reviews'}</small></div>
      <div className="digital-detail-actions">{book.reader && <Link className="button-dark" to={`/read/${book.slug}`}>Read in Stacks →</Link>}<a className="text-link" href={book.source} target="_blank" rel="noreferrer">Edition and rights source ↗</a></div>
      <p className="digital-detail-rights"><strong>{book.license}</strong><br />{book.rights}</p>
    </div>
    <div className="reviews-layout">
      <section className="review-list"><span className="eyebrow">THE READING ROOM</span><h2>Readers’ notes</h2>
        {status === 'loading' && <p className="review-muted">Gathering reader notes…</p>}
        {status === 'error' && <p className="form-error" role="alert">{error}</p>}
        {status === 'ready' && data.reviews.length === 0 && <p className="review-muted">No reviews yet. You could be the first to leave a little note.</p>}
        {data.reviews.map((review) => <article className="review-card" key={review.id}><div className="review-card-top"><strong>{review.user.name || 'A reader'}</strong><span aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></div>{review.comment && <p>{review.comment}</p>}<small>{new Date(review.createdAt).toLocaleDateString()}</small></article>)}
      </section>
      <section className="review-form-wrap"><span className="eyebrow">YOUR TURN</span><h2>Leave a review</h2>
        {token ? <form className="review-form" onSubmit={submit}><fieldset><legend>How many stars would you give this book?</legend><div className="star-picker">{[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} className={value <= rating ? 'selected' : ''} aria-label={`${value} star${value > 1 ? 's' : ''}`} aria-pressed={value === rating} onClick={() => setRating(value)}>★</button>)}</div></fieldset><label>Your thoughts<textarea rows="5" maxLength={2000} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="What stayed with you after reading?" /></label>{error && <p className="form-error" role="alert">{error}</p>}{savedMessage && <p className="form-note" role="status">{savedMessage}</p>}<button className="button-dark" disabled={!rating}>{status === 'saving' ? 'Saving…' : 'Share your review →'}</button></form> : <p className="review-muted">Sign in to rate this book and leave a note. <Link to="/login" state={{ from: location }}>Sign in →</Link></p>}
      </section>
    </div>
  </section>;
}
