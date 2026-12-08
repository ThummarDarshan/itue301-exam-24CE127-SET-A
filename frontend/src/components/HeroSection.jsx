import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { hubAPI } from '../services/api';

function LogisticsIllustration() {
  return (
    <svg
      className="hero-illustration"
      viewBox="0 0 760 620"
      role="img"
      aria-labelledby="logistics-title logistics-description"
    >
      <title id="logistics-title">Pahonch parcel sorting and delivery hub</title>
      <desc id="logistics-description">
        An original isometric illustration of a parcel hub, branded delivery van, parcels, route markers, and plants.
      </desc>
      <defs>
        <linearGradient id="scene-sky" x1="120" y1="80" x2="610" y2="510" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF9F1" />
          <stop offset="1" stopColor="#F4E9DA" />
        </linearGradient>
        <linearGradient id="hub-front" x1="300" y1="245" x2="500" y2="500" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFDF9" />
          <stop offset="1" stopColor="#E7E1D8" />
        </linearGradient>
        <linearGradient id="hub-side" x1="500" y1="245" x2="620" y2="465" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E9E0D4" />
          <stop offset="1" stopColor="#D6CEC2" />
        </linearGradient>
        <linearGradient id="van-body" x1="86" y1="354" x2="363" y2="495" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E4E7E7" />
        </linearGradient>
        <filter id="scene-shadow" x="48" y="106" width="656" height="452" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="13" />
        </filter>
        <filter id="card-shadow" x="535" y="72" width="163" height="116" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      <rect x="45" y="35" width="670" height="540" rx="38" fill="url(#scene-sky)" />
      <circle cx="592" cy="134" r="52" fill="#FFE4C9" opacity=".8" />
      <circle cx="592" cy="134" r="33" fill="#FFF6E9" />
      <path d="m92 465 272-158 297 171-270 158-299-171Z" fill="#DDD5C9" opacity=".65" filter="url(#scene-shadow)" />

      <path d="m104 420 268-155 306 176-269 156-305-177Z" fill="#F0E7DA" />
      <path d="m104 420 268-155v30L104 449v-29Z" fill="#E4D9C9" />
      <path d="m372 265 306 176v30L372 295v-30Z" fill="#D6CBBB" />

      <path d="m277 233 222-128 145 84-222 129-145-85Z" fill="#E8DED0" />
      <path d="m277 233 222-128v229L277 462V233Z" fill="url(#hub-front)" />
      <path d="m499 105 145 84v230l-145-85V105Z" fill="url(#hub-side)" />
      <path d="m261 231 237-138 161 93-237 138-161-93Z" fill="#FDFBF7" />
      <path d="m284 228 214-124 145 84-214 125-145-85Z" fill="#F5F0E8" />
      <path d="m277 232 221-128v25L277 257v-25Z" fill="#FFFFFF" />
      <path d="m498 104 146 84v24l-146-84v-24Z" fill="#E6DDD0" />

      <path d="m319 272 110-64v113l-110 64V272Z" fill="#293A45" />
      <path d="m330 278 89-52v88l-89 52v-88Z" fill="#B5D9D5" />
      <path d="M374 252v89M330 322l89-52" stroke="#E8F4F1" strokeWidth="3" opacity=".9" />
      <path d="m450 269 29-17v122l-29 17V269Z" fill="#EFE9DF" />
      <path d="m490 293 102 59v39l-102-59v-39Z" fill="#FDFCF8" />
      <path d="m507 305 68 39" stroke="#D8D0C5" strokeWidth="3" />
      <path d="m502 320 73 42" stroke="#D8D0C5" strokeWidth="3" />
      <path d="m505 372 83 48v11l-83-48v-11Z" fill="#F26A21" />
      <path d="m277 437 221-128 145 84-221 129-145-85Z" fill="#F7F1E8" opacity=".78" />

      <path d="m350 438 70-41 47 27-70 41-47-27Z" fill="#E0D6C8" />
      <path d="m350 419 70-41 47 27-70 41-47-27Z" fill="#D8995E" />
      <path d="m350 419 70-41v19l-70 41v-19Z" fill="#BF7843" />
      <path d="m420 378 47 27v19l-47-27v-19Z" fill="#AA683A" />
      <path d="m370 419 33-19 23 13-33 19-23-13Z" stroke="#F8E3C8" strokeWidth="2" />

      <path d="m412 462 51-30 34 20-51 30-34-20Z" fill="#C77B46" />
      <path d="m412 442 51-30 34 20-51 30-34-20Z" fill="#E3A269" />
      <path d="m412 442 51-30v20l-51 30v-20Z" fill="#BC7440" />
      <path d="m463 412 34 20v20l-34-20v-20Z" fill="#A96539" />
      <path d="m432 442 25-15 17 10-25 15-17-10Z" stroke="#F9E7D2" strokeWidth="2" />

      <path d="m102 407 155-90 185 106-155 90-185-106Z" fill="#F26A21" opacity=".9" />
      <path d="m123 407 132-77 162 93-132 77-162-93Z" fill="#FFF8EF" />
      <path d="m151 406 104-61 126 73-104 61-126-73Z" fill="none" stroke="#F26A21" strokeWidth="4" strokeDasharray="9 10" />
      <circle cx="151" cy="406" r="10" fill="#F26A21" stroke="white" strokeWidth="5" />
      <circle cx="277" cy="479" r="10" fill="#4B8E6A" stroke="white" strokeWidth="5" />

      <path d="m104 351 166-96 103 59v94l-166 96-103-59v-94Z" fill="url(#van-body)" />
      <path d="m104 351 166-96v94l-166 96v-94Z" fill="#FBFCFA" />
      <path d="m270 255 103 59v94l-103-59v-94Z" fill="#DDE2E2" />
      <path d="m121 356 148-85v64l-148 85v-64Z" fill="#F8FAF9" />
      <path d="m283 273 73 42v49l-73-42v-49Z" fill="#B5D6D4" />
      <path d="m289 281 61 35v34l-61-35v-34Z" fill="#CDE3E0" />
      <path d="m121 432 149-86v31l-149 86v-31Z" fill="#F26A21" />
      <path d="m140 431 20-12" stroke="white" strokeWidth="4" strokeLinecap="round" />
      <text x="169" y="429" fill="#FFFFFF" fontFamily="Arial, sans-serif" fontSize="19" fontWeight="700" letterSpacing="1">પહોંચ</text>
      <text x="170" y="448" fill="#FFF4EA" fontFamily="Arial, sans-serif" fontSize="9" fontWeight="700" letterSpacing="2">PAHONCH</text>
      <path d="m195 491 28-16 29 17-28 16-29-17Z" fill="#A9B0B2" />
      <path d="m327 414 28-16 29 17-28 16-29-17Z" fill="#A9B0B2" />
      <ellipse cx="227" cy="488" rx="24" ry="15" fill="#28343B" />
      <ellipse cx="359" cy="411" rx="24" ry="15" fill="#28343B" />
      <ellipse cx="227" cy="488" rx="10" ry="7" fill="#D7DAD8" />
      <ellipse cx="359" cy="411" rx="10" ry="7" fill="#D7DAD8" />
      <path d="m89 392 15-9v24l-15 9v-24Z" fill="#F9B25C" />

      <path d="M184 355v-52a19 19 0 1 1 38 0v30l-19 11-19 11Z" fill="#F26A21" />
      <circle cx="203" cy="302" r="7" fill="white" />
      <path d="M569 297v-46a17 17 0 1 1 34 0v27l-17 10-17 9Z" fill="#F26A21" />
      <circle cx="586" cy="250" r="6" fill="white" />

      <path d="m79 456 19-11 20 12v23l-20 12-19-11v-25Z" fill="#5E9A74" />
      <path d="M98 456v32M83 464l30 17M112 461l-27 16" stroke="#D5E9D7" strokeWidth="2" />
      <path d="m624 398 17-10 18 11v22l-18 10-17-10v-23Z" fill="#6BA27A" />
      <path d="M641 390v41M628 399l26 15M655 396l-25 15" stroke="#D8E9D5" strokeWidth="2" />
      <path d="m620 440 15-9 16 9v18l-16 9-15-9v-18Z" fill="#A5BD89" />

      <ellipse cx="614" cy="121" rx="65" ry="18" fill="#B8AA96" opacity=".22" filter="url(#card-shadow)" />
      <rect x="550" y="78" width="130" height="68" rx="20" fill="#FFFFFF" />
      <circle cx="577" cy="112" r="14" fill="#FFF0E5" />
      <path d="m577 104 8 5v8l-8 5-8-5v-8l8-5Z" fill="#F26A21" />
      <text x="600" y="108" fill="#343638" fontFamily="Arial, sans-serif" fontSize="10" fontWeight="700">ON THE MOVE</text>
      <text x="600" y="124" fill="#77736C" fontFamily="Arial, sans-serif" fontSize="9">Your parcel is in safe hands</text>
    </svg>
  );
}

function HeroSection() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubError, setHubError] = useState('');
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');

  useEffect(() => {
    let active = true;

    async function loadOperationalHubs() {
      try {
        const data = await hubAPI.getAll();
        if (!active) return;
        const operationalHubs = (data.hubs || []).filter((hub) => hub.isOperational);
        setHubs(operationalHubs);
        setOriginHubId(operationalHubs[0]?._id || '');
      } catch (error) {
        if (active) setHubError(error.message);
      } finally {
        if (active) setHubsLoading(false);
      }
    }

    loadOperationalHubs();
    return () => {
      active = false;
    };
  }, []);

  function handleShipmentSearch(event) {
    event.preventDefault();
    navigate(isAuthenticated ? '/book' : '/login?redirect=%2Fbook', {
      state: {
        bookingDraft: {
          originHubId,
          destinationCity: destinationCity.trim(),
        },
      },
    });
  }

  const bookingReady = !hubsLoading && Boolean(originHubId) && destinationCity.trim().length >= 2;

  return (
    <section className="landing-hero" id="home">
      <div className="hero-copy">
        <div className="hero-eyebrow"><span /> Delivering happiness, everywhere</div>
        <h1>Send Anything.<br /><span>Anywhere.</span></h1>
        <p className="hero-description">
          Fast, reliable and affordable parcel delivery. From your doorstep to destinations across the country, Pahonch makes every delivery simple.
        </p>
        <div className="hero-actions">
          <a
            className="hero-primary-button"
            href={isAuthenticated ? '/book' : '/login?redirect=%2Fbook'}
            onClick={(event) => {
              event.preventDefault();
              navigate(isAuthenticated ? '/book' : '/login?redirect=%2Fbook');
            }}
          >
            Book Your Parcel <span aria-hidden="true">→</span>
          </a>
          <a
            className="hero-secondary-button"
            href={isAuthenticated ? '/my-parcels' : '/login?redirect=%2Fmy-parcels'}
            onClick={(event) => {
              event.preventDefault();
              navigate(isAuthenticated ? '/my-parcels' : '/login?redirect=%2Fmy-parcels');
            }}
          >
            Track Shipment <span aria-hidden="true">↗</span>
          </a>
        </div>

        <form className="hero-shipment-search" onSubmit={handleShipmentSearch}>
          <label className="hero-search-field">
            <span>Pickup location</span>
            <select
              aria-label="Pickup location"
              value={originHubId}
              onChange={(event) => setOriginHubId(event.target.value)}
              disabled={hubsLoading || hubs.length === 0}
              required
            >
              <option value="">
                {hubsLoading ? 'Loading operational hubs...' : 'Select a pickup hub'}
              </option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>{hub.name} · {hub.city}</option>
              ))}
            </select>
          </label>
          <span className="hero-search-divider" aria-hidden="true" />
          <label className="hero-search-field">
            <span>Delivery location</span>
            <input
              aria-label="Delivery location"
              type="text"
              placeholder="Enter destination city"
              value={destinationCity}
              onChange={(event) => setDestinationCity(event.target.value)}
              minLength={2}
              required
            />
          </label>
          <button type="submit" className="hero-search-submit" aria-label="Continue to parcel booking" disabled={!bookingReady}>
            <span aria-hidden="true">→</span>
          </button>
        </form>
        {hubError && <p className="hero-hub-error" role="status">Operational hubs could not be loaded: {hubError}. You can still start a booking above.</p>}
        {!hubError && !hubsLoading && hubs.length === 0 && (
          <p className="hero-hub-error" role="status">No operational pickup hubs are currently available.</p>
        )}
        <div className="hero-reassurance"><span aria-hidden="true">✓</span> Thoughtful delivery, from pickup to doorstep</div>
      </div>

      <div className="hero-art-wrap">
        <div className="hero-art-orbit hero-art-orbit-one" />
        <div className="hero-art-orbit hero-art-orbit-two" />
        <LogisticsIllustration />
        <div className="hero-art-caption"><span className="hero-caption-dot" /><span><strong>Moving with care</strong><small>Across every destination</small></span></div>
      </div>
    </section>
  );
}

export default HeroSection;
