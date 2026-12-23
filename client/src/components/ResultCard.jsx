/**
 * ResultCard — Displays extracted bill amount, person count, and per-person split.
 *
 * Props:
 *  - totalAmount: number
 *  - currency: string (₹, $, €, etc.)
 *  - numPersons: number
 *  - splitValue: number
 */
export default function ResultCard({ totalAmount, currency, numPersons, splitValue }) {
  const fmt = (value) =>
    new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);

  return (
    <div className="result-card" id="result-card">
      {/* Status badge */}
      <div className="result-header">
        <span className="result-badge">✓ Bill Scanned Successfully</span>
      </div>

      {/* Stats grid */}
      <div className="result-grid">
        {/* Total Amount */}
        <div className="result-item" id="result-total">
          <span className="result-item-icon">🧾</span>
          <p className="result-item-label">Total Amount</p>
          <p className="result-item-value">
            <span className="result-currency">{currency}</span>
            {fmt(totalAmount)}
          </p>
        </div>

        {/* Number of Persons */}
        <div className="result-item" id="result-persons">
          <span className="result-item-icon">👥</span>
          <p className="result-item-label">Persons</p>
          <p className="result-item-value">{numPersons}</p>
        </div>

        {/* Amount per Person — highlighted */}
        <div className="result-item result-item--highlight" id="result-per-person">
          <span className="result-item-icon">💸</span>
          <p className="result-item-label">Per Person</p>
          <p className="result-item-value">
            <span className="result-currency" style={{ WebkitTextFillColor: 'var(--color-text-muted)' }}>
              {currency}
            </span>
            {fmt(splitValue)}
          </p>
        </div>
      </div>

      {/* Breakdown detail */}
      <p
        style={{
          marginTop: 18,
          fontSize: 13,
          color: 'var(--color-text-faint)',
          textAlign: 'center',
        }}
      >
        {currency}{fmt(totalAmount)} ÷ {numPersons} person{numPersons !== 1 ? 's' : ''} = {currency}{fmt(splitValue)} each
      </p>
    </div>
  );
}
