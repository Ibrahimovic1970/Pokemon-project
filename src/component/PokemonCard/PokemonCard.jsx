import React from "react";
import "./PokemonCard.css";

const PokemonCard = ({ id, name, image, type, delay = 0 }) => {
    const displayName = name ? name.charAt(0).toUpperCase() + name.slice(1) : "";
    const paddedId = `#${id.toString().padStart(3, "0")}`;

    return (
        <div
            className={`pokemon-card type-${type}`}
            style={{ animationDelay: `${delay}s` }}
            aria-label={`${displayName} card`}
        >
            <div className="card-inner">
                <span className="pokemon-id">{paddedId}</span>
                <div className="image-wrap">
                    {image ? (
                        <img src={image} alt={displayName} className="pokemon-image" loading="lazy" />
                    ) : (
                        <div className="image-placeholder" />
                    )}
                </div>
                <h3 className="pokemon-name">{displayName}</h3>
                <span className="type-badge">{type?.toUpperCase()}</span>
            </div>
        </div>
    );
};

export default PokemonCard;
