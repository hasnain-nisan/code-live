import { WebContainer } from '@webcontainer/api'

let bootPromise: Promise<WebContainer> | null = null

export async function getContainer() {
  if (!bootPromise) bootPromise = WebContainer.boot()
  return bootPromise
}