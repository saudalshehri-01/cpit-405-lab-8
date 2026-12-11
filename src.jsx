import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, Route, Routes } from 'react-router-dom';

function Shortener() {
  const [url, setUrl] = useState('');
  const [alias, setAlias] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function shorten(event) {
    event.preventDefault();
    setResult('');
    setError('');
    const destination = new URL(url);
    if (!['http:', 'https:'].includes(destination.protocol)) {
      setError('Use a URL starting with http:// or https://.');
      return;
    }

    const params = new URLSearchParams({ format: 'json', url: destination.href });
    if (alias) params.set('shorturl', alias);

    setBusy(true);
    try {
      const response = await fetch('https://is.gd/create.php?' + params);
      const data = await response.json();
      if (!response.ok || !data.shorturl) {
        throw new Error(data.errormessage || 'Could not shorten this link.');
      }
      setResult(data.shorturl);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <h1>Link Shortener</h1>
    <form onSubmit={shorten}>
      <label htmlFor="url">Long URL</label>
      <input id="url" type="url" required value={url} onChange={event => setUrl(event.target.value)} />
      <label htmlFor="alias">Custom alias (optional)</label>
      <input id="alias" value={alias} onChange={event => setAlias(event.target.value)}
        pattern="[A-Za-z0-9_]{5,30}" title="Use 5–30 letters, numbers, or underscores." />
      <button disabled={busy}>{busy ? 'Shortening…' : 'Shorten URL'}</button>
    </form>
    <div role="status">
      {error && <p>{error}</p>}
      {result && <p>Short link: <a href={result} target="_blank" rel="noreferrer">{result}</a></p>}
    </div>
  </>;
}

function About() {
  return <>
    <h1>About Us</h1>
    <p>This CPIT-405 project uses React Router for navigation and is.gd to create short links.</p>
    <p>Leave the alias empty to generate one automatically, or choose an available alias.</p>
  </>;
}

createRoot(document.getElementById('root')).render(
  <HashRouter>
    <main>
      <nav><Link to="/">Shortener</Link><Link to="/about">About Us</Link></nav>
      <Routes>
        <Route path="/" element={<Shortener />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </main>
  </HashRouter>
);
