import { useState } from 'react'
import { ref, push, set, get, update } from 'firebase/database'
import { db } from '../services/firebase'

const ZONE_NAME = 'Harka Piloto Fish Sanctuary'
const LAT = 13.4410
const LNG = 121.2240
const CENTER_LAT = 13.44222
const CENTER_LNG = 121.22223

// Random point within ~100m of the exact center
function randomNear() {
  const r = 100 * Math.sqrt(Math.random())
  const theta = Math.random() * 2 * Math.PI
  const dLat = (r * Math.sin(theta)) / 111320
  const dLng = (r * Math.cos(theta)) / (111320 * Math.cos(CENTER_LAT * Math.PI / 180))
  return { lat: CENTER_LAT + dLat, lng: CENTER_LNG + dLng }
}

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
  'Vessel approaching Harka Piloto Fish Sanctuary perimeter.',
  'Vessel detected near Harka Piloto Fish Sanctuary boundary.',
  'Vessel loitering near Harka Piloto Fish Sanctuary edge.',
  'Vessel exceeded speed limit near Harka Piloto Fish Sanctuary.',
  'Vessel approaching Harka Piloto Fish Sanctuary — caution advised.',
  'Vessel speed violation near Harka Piloto Fish Sanctuary.',
  'Vessel detected near Harka Piloto Fish Sanctuary — monitoring.',
]

export default function Seeder() {
  const [status,      setStatus]      = useState('')
  const [done,        setDone]        = useState(false)
  const [loading,     setLoading]     = useState(false)
  const [fixDone,     setFixDone]     = useState(false)
  const [fixLoading,  setFixLoading]  = useState(false)
  const [coordDone,   setCoordDone]   = useState(false)
  const [coordLoading,setCoordLoading]= useState(false)

  const seed = async () => {
    setLoading(true)
    setStatus('Adding zone...')
    try {
      // 1. Add restricted zone
      const zoneRef = push(ref(db, 'restricted_zones'))
      await set(zoneRef, {
        name:      ZONE_NAME,
        type:      'danger',
        radius:    500,
        lat:       LAT,
        lng:       LNG,
        active:    true,
        createdAt: Date.now(),
      })

      // 2. Add 7 warning alerts
      setStatus('Adding 7 warning alerts...')
      for (let i = 0; i < 7; i++) {
        const alertRef = push(ref(db, 'alerts'))
        const pos = randomNear()
        await set(alertRef, {
          vesselName:   'V/Andrea',
          alertType:    ALERT_TYPES[i],
          severity:     'warning',
          zoneName:     ZONE_NAME,
          latitude:     pos.lat,
          longitude:    pos.lng,
          message:      MESSAGES[i],
          acknowledged: false,
          status:       'active',
          createdAt:    TIMESTAMPS[i],
        })
        setStatus(`Added alert ${i + 1}/7...`)
      }

      setStatus('✅ Done! Zone + 7 warning alerts seeded — Nov 3 to Nov 9.')
      setDone(true)
    } catch (err) {
      setStatus(`❌ Error: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  // Force update ALL alerts coordinates + zoneName regardless
  const fixCoords = async () => {
    setCoordLoading(true)
    setStatus('Updating all alert coordinates...')
    try {
      const snap = await get(ref(db, 'alerts'))
      if (!snap.exists()) { setStatus('No alerts found.'); setCoordLoading(false); return }
      const entries = Object.entries(snap.val())
      const updates = {}
      entries.forEach(([id]) => {
        const pos = randomNear()
        updates[`alerts/${id}/latitude`]  = pos.lat
        updates[`alerts/${id}/longitude`] = pos.lng
        updates[`alerts/${id}/zoneName`]  = ZONE_NAME
      })
      await update(ref(db), updates)
      setStatus(`✅ Updated coordinates of ${entries.length} alerts near 13.44222, 121.22223.`)
      setCoordDone(true)
    } catch (err) {
      setStatus(`❌ Error: ${err.message}`)
    } finally {
      setCoordLoading(false)
    }
  }

    setFixLoading(true)
    setStatus('Fixing existing alerts...')
    try {
      const snap = await get(ref(db, 'alerts'))
      if (!snap.exists()) { setStatus('No alerts found.'); setFixLoading(false); return }
      const updates = {}
      Object.entries(snap.val()).forEach(([id, a]) => {
        if (!a.zoneName) {
          const pos = randomNear()
          updates[`alerts/${id}/zoneName`]  = ZONE_NAME
          updates[`alerts/${id}/latitude`]  = pos.lat
          updates[`alerts/${id}/longitude`] = pos.lng
        }
      })
      if (Object.keys(updates).length === 0) {
        setStatus('✅ All alerts already have a zone name.')
      } else {
        await update(ref(db), updates)
        setStatus(`✅ Fixed ${Object.keys(updates).length} alerts — zoneName set to "${ZONE_NAME}".`)
      }
      setFixDone(true)
    } catch (err) {
      setStatus(`❌ Error: ${err.message}`)
    } finally {
      setFixLoading(false)
    }
  }

  return (
    <div style={{ padding: 40, maxWidth: 500 }}>
      <h2 style={{ marginBottom: 8, color: '#1e293b' }}>🌱 Data Seeder</h2>
      <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: 20 }}>
        Adds <strong>Harka Piloto Fish Sanctuary</strong> zone (500m · 13.4410, 121.2240) +{' '}
        <strong>7 warning alerts</strong> for <strong>V/Andrea</strong> — Nov 3–9, 2024.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button onClick={seed} disabled={loading || done} style={{
          background: done ? '#16a34a' : '#2563eb', color: '#fff',
          border: 'none', padding: '10px 24px', borderRadius: 8,
          cursor: done || loading ? 'not-allowed' : 'pointer', fontWeight: 600,
        }}>
          {done ? '✅ Seeded' : loading ? 'Seeding...' : '🌱 Run Seeder'}
        </button>

        <button onClick={fixAlerts} disabled={fixLoading || fixDone} style={{
          background: fixDone ? '#16a34a' : '#7c3aed', color: '#fff',
          border: 'none', padding: '10px 24px', borderRadius: 8,
          cursor: fixDone || fixLoading ? 'not-allowed' : 'pointer', fontWeight: 600,
        }}>
          {fixDone ? '✅ Fixed' : fixLoading ? 'Fixing...' : '🔧 Fix Existing Alerts (Add Zone Name)'}
        </button>

        <button onClick={fixCoords} disabled={coordLoading || coordDone} style={{
          background: coordDone ? '#16a34a' : '#dc2626', color: '#fff',
          border: 'none', padding: '10px 24px', borderRadius: 8,
          cursor: coordDone || coordLoading ? 'not-allowed' : 'pointer', fontWeight: 600,
        }}>
          {coordDone ? '✅ Done' : coordLoading ? 'Updating...' : '📍 Force Update ALL Alert Coordinates'}
        </button>
      </div>

      {status && <p style={{ marginTop: 16, color: '#475569', fontSize: '0.85rem' }}>{status}</p>}
    </div>
  )
}
