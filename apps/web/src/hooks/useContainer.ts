import { useEffect, useState } from 'react'
import { getContainer } from '../lib/container'
import type { WebContainer } from '@webcontainer/api'

export function useContainer() {
  const [container, setContainer] = useState<WebContainer | null>(null)

  useEffect(() => {
    getContainer().then(setContainer)
  }, [])

  return container
}