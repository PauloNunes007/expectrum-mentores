import { useEffect, useState } from 'react'
import { listAnnouncements, MURAL_EVENT } from '../../data/api'

/** Quantos avisos do mural ainda não foram lidos. Atualiza quando o mural é lido. */
export function useUnreadCount() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let active = true
    const load = () => listAnnouncements().then((list) => active && setCount(list.filter((a) => !a.read).length), () => undefined)
    load()
    window.addEventListener(MURAL_EVENT, load)
    return () => {
      active = false
      window.removeEventListener(MURAL_EVENT, load)
    }
  }, [])
  return count
}
