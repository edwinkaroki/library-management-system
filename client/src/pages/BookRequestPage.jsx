import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api.js';

export default function BookRequestPage() {
  const [form, setForm] = useState({ title: '', author: '', note: '' });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
  async function submit(event) {
    event.preventDefault(); setStatus('sending'); setError('');
    try {
      await apiRequest('/book-requests', { method: 'POST', token, body: form });
      setStatus('sent'); setForm({ title: '', author: '', note: '' });
    } catch (cause) { setError(cause.message || 'Could not send your suggestion.'); setStatus('idle'); }
  }
  return <section className="request-page"><Link to="/" className="back-link">← BACK TO THE CATALOG</Link><div className="request-intro"><span className="eyebrow">A NOTE FOR THE LIBRARY</span><h1>What should we<br /><em>read next?</em></h1><p>Tell us about a book you’d love to find on the shelf. We’ll add it to the suggestion list for the library team.</p></div><form className="request-form" onSubmit={submit}><label>Book title<input required minLength={2} maxLength={180} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="The name of the book" /></label><label>Author <span>optional</span><input maxLength={140} value={form.author} onChange={(event) => setForm({ ...form, author: event.target.value })} placeholder="Who wrote it?" /></label><label>Why would you like it? <span>optional</span><textarea rows="4" maxLength={1000} value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="A little note for the librarian" /></label>{error && <p className="form-error" role="alert">{error}</p>}{status === 'sent' && <p className="form-note" role="status">Thank you! Your suggestion has reached the library team. ✳</p>}<button className="button-dark" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send book suggestion →'}</button></form></section>;
}
