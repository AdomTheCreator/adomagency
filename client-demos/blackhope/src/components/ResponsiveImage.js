import { jsx as _jsx } from 'react/jsx-runtime';
import { getResponsiveImageProps } from '../utils/responsiveImages.js';

export function ResponsiveImage({ src, sizes = '100vw', decoding = 'async', ...props }) {
    return _jsx('img', { ...getResponsiveImageProps(src, sizes), decoding, ...props });
}
