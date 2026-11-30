import { useState } from 'react'
import { imageUrl } from '../lib/compendium'
import { Icon } from './Icon'

interface Props {
  /** English item name (used to build the Compendium image URL). */
  name: string
  /** Category icon shown while there is no image or when it fails to load. */
  fallback: string
  /** Use a known image URL (from the JSON entry) instead of building one. */
  src?: string
  /** Skip the network and show the fallback icon (objects with no Compendium entry). */
  disabled?: boolean
  /** Above-the-fold picture (item page hero): load now, with high priority. */
  eager?: boolean
}

/**
 * Item picture served by the Hyrule Compendium API (hotlinked, not stored in this repo).
 * Falls back to the app's own category icon when the image is missing or fails.
 */
export function ItemImage({ name, fallback, src, disabled, eager }: Props) {
  const url = src ?? imageUrl(name)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)

  if (disabled || !name || failedUrl === url) return <Icon name={fallback} />
  return (
    <>
      {!loaded && <Icon name={fallback} />}
      <img
        src={url}
        alt={name}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
        referrerPolicy="no-referrer"
        style={loaded ? undefined : { position: 'absolute', opacity: 0, width: 1, height: 1 }}
        onLoad={() => setLoaded(true)}
        onError={() => setFailedUrl(url)}
      />
    </>
  )
}
