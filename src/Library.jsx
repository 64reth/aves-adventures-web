import { publicUrl } from "./domain.js";
import React, { useEffect, useRef, useState } from "react";
import { books, author, featuredBook } from "./catalog.js";
import "./Library.css";

// Keep normal links for copying, new tabs and the pre-rendered site.
function Local({ go, href, children, ...props }) {
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        if (
          !go ||
          event.button ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        go(href);
      }}
    >
      {children}
    </a>
  );
}

function Buy({ book, children }) {
  return (
    <a
      className="lib-buy"
      href={book.url}
      target="_blank"
      rel="noopener noreferrer"
      referrerPolicy="no-referrer"
    >
      {children || "Buy on Amazon UK"} <span aria-hidden="true">↗</span>
      <span className="lib-sr"> (external retailer, opens a new tab)</span>
    </a>
  );
}

function Preview({ book }) {
  const [page, setPage] = useState(null);
  const reader = useRef(null);
  const [textMode, setTextMode] = useState(false);
  useEffect(() => {
    if (page !== null && !reader.current.open) reader.current.showModal();
  }, [page]);
  const step = (delta) =>
    setPage((n) => (n + delta + book.pages.length) % book.pages.length);
  return (
    <>
      <button type="button" className="lib-preview" onClick={() => setPage(0)}>
        Preview pages
      </button>
      <dialog
        ref={reader}
        aria-label={book.title + " preview"}
        onClose={() => {
          setPage(null);
          setTextMode(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
      >
        {page !== null && (
          <>
            <header>
              <span>
                Page {page + 1}/{book.pages.length}
              </span>
              <button type="button" onClick={() => setTextMode(!textMode)}>
                {textMode ? "Art" : "Text"}
              </button>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => reader.current.close()}
              >
                Close ×
              </button>
            </header>
            <div aria-live="polite">
              {textMode ? (
                <p className="lib-transcript">{book.pageText[page]}</p>
              ) : (
                <img src={book.pages[page]} alt={book.pageText[page]} />
              )}
            </div>
            <footer>
              <button
                type="button"
                aria-label="Previous page"
                onClick={() => step(-1)}
              >
                ← Previous
              </button>
              <button
                type="button"
                aria-label="Next page"
                onClick={() => step(1)}
              >
                Next →
              </button>
            </footer>
          </>
        )}
      </dialog>
    </>
  );
}

function Book({ book, go }) {
  return (
    <>
      <nav className="lib-crumbs">
        <Local go={go} href="/books">
          ← All books
        </Local>
        {go && (
          <Local go={go} href="/shop">
            Back to shop →
          </Local>
        )}
      </nav>
      <article className="lib-detail">
        <img
          className="lib-cover"
          src={book.cover}
          alt={"Cover of " + book.title}
        />
        <div>
          {book.featured && <span className="lib-tag">Latest release</span>}
          <h1>{book.title}</h1>
          <strong>By {book.credit}</strong>
          {book.description && <p>{book.description}</p>}
          <div className="lib-actions">
            {go && <Preview book={book} key={book.id} />}
            <Buy book={book} />
          </div>
        </div>
      </article>
      {!go && (
        <section className="lib-pages">
          <h2>Preview pages</h2>
          {book.pages.map((src, i) => (
            <img key={src} src={src} alt={book.pageText[i]} loading="lazy" />
          ))}
        </section>
      )}
    </>
  );
}

function Catalogue({ go }) {
  return (
    <>
      <h1>The Storybook Shop</h1>
      <p>Explore Taryn Allen’s books and peek inside each story.</p>
      <div className="lib-shelf">
        {books.map((book) => (
          <Local go={go} href={book.path} key={book.id}>
            <img className="lib-cover" src={book.cover} alt="" />
            <div>
              {book.featured && <span className="lib-tag">Latest release</span>}
              <h2>{book.title}</h2>
              <span className="lib-open">Look inside →</span>
            </div>
          </Local>
        ))}
      </div>
    </>
  );
}

function Author({ go }) {
  return (
    <article className="lib-detail">
      <img
        className="lib-portrait"
        src={author.portrait}
        alt={author.name + " with her characters"}
      />
      <div>
        <span className="lib-tag">Meet the author</span>
        <h1>{author.name}</h1>
        {author.words.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <div className="lib-actions">
          <Local className="lib-preview" go={go} href="/books">
            Explore the books →
          </Local>
          {go && (
            <Local go={go} href="/arcade/magic-art">
              Draw in the studio →
            </Local>
          )}
        </div>
      </div>
    </article>
  );
}

function PostOffice({ go }) {
  const [stamp, choose] = useState(0);
  return (
    <>
      <h1>Village Post Office</h1>
      <p>Pick a postcard. Ask a grown-up before leaving the village.</p>
      <div className="postcards">
        {books.map((book, i) => (
          <button
            key={book.id}
            aria-pressed={stamp === i}
            onClick={() => choose(i)}
          >
            <img src={book.cover} alt="" />
            {book.title}
          </button>
        ))}
      </div>
      <div className="envelope" aria-live="polite">
        <img src={books[stamp].cover} alt="" />
        <div>
          <strong>{books[stamp].title}</strong>
          <div className="lib-actions">
            <Local go={go} href={books[stamp].path}>
              Read inside
            </Local>
            <Buy book={books[stamp]} />
          </div>
        </div>
      </div>
      <p>Amazon UK opens in a new tab.</p>
      <details>
        <summary>Share links</summary>
        <p>Copy a link to share Little World or the selected book preview.</p>
        <label>Little World <input readOnly value={publicUrl()} onFocus={e => e.target.select()} /></label>
        <label>Postcard book <input readOnly value={publicUrl(books[stamp].path)} onFocus={e => e.target.select()} /></label>
      </details>
    </>
  );
}

function Notice({ go }) {
  return (
    <>
      <h1>Village Noticeboard</h1>
      <Local className="pinned" go={go} href={featuredBook.path}>
        <img src={featuredBook.cover} alt="" />
        <span>
          Latest release<strong>{featuredBook.title}</strong>Peek inside →
        </span>
      </Local>
      <Local className="lib-preview" go={go} href="/shop">
        Visit the bookshop
      </Local>
    </>
  );
}

function Links() {
  return (
    <>
      <h1>Official links</h1>
      <p>For grown-ups. These book links open Amazon UK in a new tab.</p>
      <ul className="lib-links">
        {books.map((book) => (
          <li key={book.id}>
            <img src={book.cover} alt="" />
            <Buy book={book}>{book.title}</Buy>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Library({ path, go }) {
  const book = books.find((b) => b.path === path.replace(/\/$/, ""));
  const heading = useRef(null);
  useEffect(() => {
    if (heading.current) {
      heading.current.focus({ preventScroll: true });
      heading.current.scrollTop = 0;
    }
  }, [path]);
  const scene =
    path === "/author"
      ? "studio"
      : path === "/links"
        ? "post"
        : path === "/notice"
          ? "board"
          : "shop";
  return (
    <section
      tabIndex={-1}
      className={"library " + (go ? "desk " + scene : "")}
      ref={heading}
    >
      {go && !book && (
        <Local
          className="walk-back"
          go={go}
          href={scene === "shop" ? "/shop" : scene === "board" ? "/" : "/lane"}
        >
          ←{" "}
          {scene === "shop"
            ? "Bookshop"
            : scene === "board"
              ? "Square"
              : "Village Lane"}
        </Local>
      )}
      {go && (
        <img className="landmark" src={"/world/" + scene + ".png"} alt="" />
      )}
      <div className="lib-paper">
        {book ? (
          <Book go={go} book={book} />
        ) : path === "/author" ? (
          <Author go={go} />
        ) : path === "/notice" ? (
          <Notice go={go} />
        ) : path === "/links" ? (
          go ? (
            <PostOffice go={go} />
          ) : (
            <>
              <h1>Official links</h1>
              {books.map((b) => (
                <p key={b.id}>
                  <Buy book={b}>{b.title}</Buy>
                </p>
              ))}
            </>
          )
        ) : (
          <Catalogue go={go} />
        )}
      </div>
    </section>
  );
}
