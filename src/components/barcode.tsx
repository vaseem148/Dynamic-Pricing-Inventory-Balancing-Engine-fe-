import { useMemo } from 'react';
import { bars, productCode } from '~/lib/code128';
import { cn } from '~/lib/cn';

/** The bar code of a product: Code 128 of its number, which a real scanner reads. */
export function Barcode({ productId, className }: { productId: number; className?: string }) {
  const { path, modules } = useMemo(() => bars(productCode(productId)), [productId]);
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${String(modules)} 1`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      fill="currentColor"
      className={cn('block', className)}
    >
      <path d={path} />
    </svg>
  );
}
