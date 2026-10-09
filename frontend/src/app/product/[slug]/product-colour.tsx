'use client';

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { ProductGallery } from './product-gallery';

type ColourState = [string | null, Dispatch<SetStateAction<string | null>>];

const ColourContext = createContext<ColourState>([null, () => undefined]);

/**
 * The colour a customer has picked on a product page, shared by the gallery
 * (which shows that colour's photos) and the size picker (which shows that
 * colour's stock).
 */
export function ProductColourProvider({
  initial,
  children,
}: {
  initial: string | null;
  children: ReactNode;
}) {
  const state = useState<string | null>(initial);
  return <ColourContext.Provider value={state}>{children}</ColourContext.Provider>;
}

export function useProductColour(): ColourState {
  return useContext(ColourContext);
}

/**
 * The gallery for the picked colour: its own photos plus any shared ones
 * (no colour). A colour with no photos of its own shows everything, so the
 * page never goes blank.
 */
export function ColourGallery({
  images,
  alt,
}: {
  images: { url: string; color: string | null }[];
  alt: string;
}) {
  const [colour] = useProductColour();
  const key = colour?.trim().toLowerCase() ?? '';
  const own = images.filter(
    (image) => (image.color ?? '').trim().toLowerCase() === key,
  );
  const shown =
    key && own.length > 0
      ? images.filter(
          (image) =>
            !image.color || image.color.trim().toLowerCase() === key,
        )
      : images;

  return (
    <ProductGallery
      // A new colour starts at its first photo.
      key={key}
      images={shown.map((image) => image.url)}
      alt={alt}
    />
  );
}
