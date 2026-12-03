import { useState } from 'react'
import { ref, push, set } from 'firebase/database'
import { db } from '../services/firebase'

const LAT = 13.3500
const LNG = 121.0800

// 27 timestamps — Nov 3 to Nov 26, spread across days
const TIMESTAMPS = [
  new Date('2024-11-03T06:14:00').getTime(),
  new Date('2024-11-03T18:32:00').getTime(),
  new Date('2024-11-04T07:05:00').getTime(),
  new Date('2024-11-04T20:58:00').getTime(),
  new Date('2024-11-05T08:44:00').getTime(),
  new Date('2024-11-06T09:33:00').getTime(),
  new Date('2024-11-06T17:22:00').getTime(),
  new Date('2024-11-07T11:10:00').getTime(),
  new Date('2024-11-08T14:45:00').getTime(),
  new Date('2024-11-09T06:30:00').getTime(),
  new Date('2024-11-10T09:15:00').getTime(),
  new Date('2024-11-11T13:00:00').getTime(),
  new Date('2024-11-12T07:50:00').getTime(),
  new Date('2024-11-13T16:20:00').getTime(),
  new Date('2024-11-14T10:05:00').getTime(),
  new Date('2024-11-15T08:30:00').getTime(),
  new Date('2024-11-16T19:45:00').getTime(),
  new Date('2024-11-17T12:10:00').getTime(),
  new Date('2024-11-18T07:25:00').getTime(),
  new Date('2024-11-19T15:40:00').getTime(),
  new Date('2024-11-20T09:55:00').getTime(),
  new Date('2024-11-21T11:30:00').getTime(),
  new Date('2024-11-22T14:00:00').getTime(),
  new Date('2024-11-23T08:20:00').getTime(),
  new Date('2024-11-24T17:35:00').getTime(),
  new Date('2024-11-25T10:50:00').getTime(),
  new Date('2024-11-26T13:15:00').getTime(),
]

// 22 critical, 5 warning
const SEVERITIES = [
  'critical','critical','warning','critical','critical',
  'critical','warning','critical','critical','critical',
  'critical','warning','critical','critical','critical',
  'critical','critical','warning','critical','critical',
  'critical','warning','critical','critical','critical',
  'critical','critical',
]

const ALERT_TYPES = [
  'zone_violation','border_breach','speed_violation','zone_violation','border_breach',
  'zone_violation','zone_violation','border_breach','zone_violation','border_breach',
  'zone_violation','speed_violation','border_breach','zone_violation','border_breach',
  'zone_violation','border_breach','zone_violation','border_breach','zone_violation',
  'border_breach','speed_violation','zone_violation','border_breach','zone_violation',
  'border_breach','zone_violation',
]

const MESSAGES = [
  'Vessel entered restricted zone boundary.',
  'Vessel breached maritime border — immediate response required.',
  'Vessel exceeded speed limit near restricted area.',
  'Vessel detected inside exclusion zone.',
  'Critical border breach detected — coast guard notified.',
  'Vessel inside danger zone — no entry violation.',
  'Vessel approaching restricted zone perimeter.',
  'Border breach confirmed — vessel unresponsive.',
  'Vessel re-entered restricted zone after warning.',
  'Vessel detected crossing maritime boundary.',
  'Vessel inside restricted fishing zone.',
  'Vessel speed violation near protected marine area.',
  'Border breach — vessel ignored radio contact.',
  'Vessel entered exclusion zone without clearance.',
  'Critical breach — vessel heading deeper into restricted area.',
  'Vessel detected inside danger zone at night.',
  'Border breach — vessel changed course after detection.',
  'Vessel loitering near restricted zone edge.',
  'Vessel breached border for the second time today.',
  'Vessel inside restricted zone — SMS alert sent.',
  'Critical border breach — buzzer triggered on vessel.',
  'Vessel speed exceeded limit near marine sanctuary.',
  'Vessel entered restricted zone from southern approach.',
  'Border breach — vessel unidentified, no MMSI response.',
  'Vessel detected inside exclusion zone at low speed.',
  'Critical breach — vessel anchored inside restricted zone.',
  'Vessel re-entered restricted zone after patrol warning.',
]

export default function Seeder() {
  const [status,  setStatus]  = useState('')
  const [done,    setDone]    = useState(false)
  const [loading, setLoading] = useState(false)

  const seed = async () => {
    setLoading(true)
    setStatus('Seeding 27 alerts...')
    try {
      for (let i = 0; i < 27; i++) {
        const alertRef = push(ref(db, 'alerts'))
        await set(alertRef, {
          vesselName:   'V/Andrea',
          alertType:    ALERT_TYPES[i],
          severity:     SEVERITIES[i],
          latitude:     LAT + (Math.random() * 0.04 - 0.02),
          longitude:    LNG + (Math.random() * 0.04 - 0.02),
          message:      MESSAGES[i],
          acknowledged: false,
          status:       'active',
          createdAt:    TIMESTAMPS[i],
        })
        setStatus(`Added alert ${i + 1}/27...`)
      }
      setStatus('✅ Done! 27 alerts seeded (22 critical, 5 warning) — Nov 3 to Nov 26.')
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
        Adds <strong>27 alerts</strong> for <strong>V/Andrea</strong> —{' '}
        <strong style={{ color: '#dc2626' }}>22 critical</strong> +{' '}
        <strong style={{ color: '#d97706' }}>5 warning</strong> from Nov 3–26, 2024.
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
