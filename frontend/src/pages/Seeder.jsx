import { useState } from 'react'
import { ref, push, set } from 'firebase/database'
import { db } from '../services/firebase'

const LAT = 13.3500
const LNG = 121.0800

const TIMESTAMPS = [
  new Date('2024-11-03T06:14:00').getTime(),
  new Date('2024-11-04T07:05:00').getTime(),
  new Date('2024-11-04T20:58:00').getTime(),
  new Date('2024-11-05T08:44:00').getTime(),
  new Date('2024-11-06T09:33:00').getTime(),
  new Date('2024-11-07T11:10:00').getTime(),
  new Date('2024-11-09T06:30:00').getTime(),
]

const ALERT_TYPES = [
  'speed_violation','zone_violation','zone_violation',
  'speed_violation','zone_violation','zone_violation','speed_violation',
]

const MESSAGES = [
  'Vessel approaching restricted zone perimeter.',
  'Vessel detected near restricted zone boundary.',
  'Vessel loitering near restricted zone edge.',
  'Vessel exceeded speed limit near restricted area.',
  'Vessel approaching exclusion zone — caution advised.',
  'Vessel speed violation near protected marine area.',
  'Vessel detected near maritime boundary — monitoring.',
]

export default function Seeder() {
  const [status,  setStatus]  = useState('')
  const [done,    setDone]    = useState(false)
  const [loading, setLoading] = useState(false)

  const seed = async () => {
    setLoading(true)
    setStatus('Seeding 7 warning alerts...')
    try {
      for (let i = 0; i < 7; i++) {
        const alertRef = push(ref(db, 'alerts'))
        await set(alertRef, {
          vesselName:   'V/Andrea',
          alertType:    ALERT_TYPES[i],
          severity:     'warning',
          latitude:     LAT + (Math.random() * 0.04 - 0.02),
          longitude:    LNG + (Math.random() * 0.04 - 0.02),
          message:      MESSAGES[i],
          acknowledged: false,
          status:       'active',
          createdAt:    TIMESTAMPS[i],
        })
        setStatus(`Added alert ${i + 1}/7...`)
      }
      setStatus('✅ Done! 7 warning alerts seeded — Nov 3 to Nov 9.')
      setDone(true)
    } catch (err) {
      setStatus(`❌ Error: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: 40, maxWidth: 500 }}>
      <h2 style={{ marginBottom: 8, color: '#1e293b' }}>🌱 Data Seeder</h2>
      <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: 20 }}>
        Adds <strong>7 warning alerts</strong> for <strong>V/Andrea</strong> — Nov 3–9, 2024.
      </p>
      <button
        onClick={seed}
        disabled={loading || done}
        style={{
          background: done ? '#16a34a' : '#2563eb', color: '#fff',
          border: 'none', padding: '10px 24px', borderRadius: 8,
          cursor: done || loading ? 'not-allowed' : 'pointer', fontWeight: 600,
        }}
      >
        {done ? '✅ Seeded' : loading ? 'Seeding...' : 'Run Seeder'}
      </button>
      {status && <p style={{ marginTop: 16, color: '#475569', fontSize: '0.85rem' }}>{status}</p>}
    </div>
  )
}
