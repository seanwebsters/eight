import { useState, type ImgHTMLAttributes } from 'react';

/** Image that fades in once decoded, over a dark base so nothing ever flashes white. */
export function Img({ className = '', ...rest }: ImgHTMLAttributes<HTMLImageElement>) {
  const [loaded, setLoaded] = useState(false);
  return (
    <img
      {...rest}
      ref={(el) => { if (el?.complete && el.naturalWidth && !loaded) setLoaded(true); }}
      draggable={false}
      decoding="async"
      onLoad={() => setLoaded(true)}
      className={`${className} transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}
