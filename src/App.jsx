import { useState, useEffect } from 'react'

const userName = "b3ae20bd642b3a42b78a3e7d6c8d2a58a0b7f22c35a99ec48a996f74d91d9684"

async function hashString(string) {
  const utf8 = new TextEncoder().encode(string.trim().toUpperCase());
  const hashBuffer = await crypto.subtle.digest('SHA-256', utf8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

const getDeadline = () => {
  const deadline = new Date('03/03/2026');
  deadline.setHours(23, 59, 0, 0);
  return deadline;
};

const calculateTimeLeft = (deadline) => {
  const now = new Date();
  const diff = deadline - now;
  if (diff <= 0) return { expired: true, text: '00:00:00' };

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return {
    expired: false,
    text: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  };
};

export default function App() {
  const [currentPage, setCurrentPage] = useState(1)
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const [isExpired, setIsExpired] = useState(() => {
    const { expired } = calculateTimeLeft(getDeadline());
    return expired;
  });

  const [timeLeft, setTimeLeft] = useState(() => {
    const { text } = calculateTimeLeft(getDeadline());
    return text;
  });

  useEffect(() => {
    if (isExpired) return;

    const deadline = getDeadline();
    const timer = setInterval(() => {
      const { expired, text } = calculateTimeLeft(deadline);
      if (expired) {
        setIsExpired(true);
        clearInterval(timer);
      }
      setTimeLeft(text);
    }, 1000);

    return () => clearInterval(timer);
  }, [isExpired]);


  if (isExpired) {
    return (
      <div className="fade-in expired-screen">
        <h1>This page is no longer available.</h1>
      </div>
    )
  }

  const handleContinue = async (e) => {
    if (e) e.preventDefault();
    const inputHash = await hashString(name);
    if (inputHash === userName) {
      setCurrentPage(2)
    } else {
      setError('Thank you. This page is not for you.')
    }
  }

  const handleResponse = (response) => {
    setCurrentPage(response === 'Yes' ? 3 : 'no-response')
  }

  return (
    <>
      <div className="ambient-glow" />
      <div className="container">
        {currentPage === 1 && (
          <div className="fade-in">
            <h1>This page exists only until 11:59 PM tonight.</h1>

            <div className="countdown">{timeLeft}</div>

            <form onSubmit={handleContinue}>
              <div className="input-group">
                <label htmlFor="name">Enter your first name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Name"
                  disabled={!!error}
                />
              </div>

              {error ? (
                <p className="fade-in" style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>{error}</p>
              ) : (
                <button type="submit">Continue</button>
              )}
            </form>
          </div>
        )}

        {currentPage === 2 && (
          <div className="fade-in">
            <h1>Do you think we can talk?</h1>
            <div className="button-row">
              <button onClick={() => handleResponse('Yes')}>Yes</button>
              <button className="secondary-btn" onClick={() => handleResponse('No')}>No</button>
            </div>
            <div className="countdown" style={{ marginTop: '3rem', opacity: 0.5 }}>{timeLeft}</div>
          </div>
        )}

        {currentPage === 3 && (
          <div className="fade-in">
            <p style={{ marginBottom: '1.5rem' }}>
              Hi, I wanted to reach out one last time because I genuinely don’t understand how you’re feeling.
            </p>
            <p style={{ marginBottom: '1.5rem' }}>
              I’m leaving in two days. If you feel we can talk, just unblock me. I’ll wait until midnight.
            </p>
            <p style={{ marginBottom: '1.5rem' }}>
              If not, I’ll take that as my answer. Maybe I misunderstood things or read too much into them. Either way, I respect your space and won’t reach out again.
            </p>
            <p style={{ fontWeight: '600' }}>Take care.</p>

            <div className="countdown" style={{ marginTop: '2rem' }}>{timeLeft}</div>
            <span className="small-text" style={{ textAlign: 'center', display: 'block', opacity: 0.5 }}>
              This page disappears tonight.
            </span>
          </div>
        )}

        {currentPage === 'no-response' && (
          <div className="fade-in">
            <p>Goodbye.</p>
          </div>
        )}
      </div>
    </>
  )
}
