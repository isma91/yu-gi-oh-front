/* eslint-disable @next/next/no-img-element */
import React, { useState } from "react";
import { pictureUrl } from "@/api/client";

type CardImageProps = {
    src: string | null | undefined;
    alt: string;
    zoom?: boolean;
    style?: React.CSSProperties;
};

/**
 * Pictures come from the API host, a plain img with lazy loading is enough (no Next image optimization)
 */
export default function CardImage({ src, alt, zoom = false, style }: CardImageProps) {
    const [failed, setFailed] = useState(false);
    return (
        <img
            src={failed ? pictureUrl(null) : pictureUrl(src)}
            alt={alt}
            loading="lazy"
            className={`card-picture${zoom ? " card-picture-zoom" : ""}`}
            style={style}
            onError={() => setFailed(true)}
        />
    );
}
