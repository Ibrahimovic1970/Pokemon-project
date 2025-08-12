import React, { useEffect, useState, useRef } from "react";
import PokemonCard from "../PokemonCard/PokemonCard";
import "./PokemonGrid.css";

/**
 * Strategy:
 * 1. Ambil total evolution-chain count dari API (pokeapi).
 * 2. Loop dan fetch evolution-chain per batch (batchSize) untuk menghindari spike.
 * 3. Dari setiap evolution chain, ambil nama species secara urut (base -> evo1 -> evo2 ...).
 * 4. Fetch details tiap pokemon (batched) lalu push ke list final.
 *
 * NOTE: Jika API rate-limit muncul, turunkan batchSize atau delay antar-batch.
 */

const BATCH_CHAIN_SIZE = 60; // jumlah chain per batch (sesuaikan kalau perlu)
const MAX_CHAINS = 500; // batasi untuk safety, ubah sesuai kebutuhan (atau ambil count dinamis)

const PokemonGrid = () => {
    const [pokemonList, setPokemonList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;
        const fetchAllEvolutionChains = async () => {
            try {
                // 1) ambil total count
                const countRes = await fetch("https://pokeapi.co/api/v2/evolution-chain?limit=1");
                const countJson = await countRes.json();
                const totalChains = Math.min(countJson.count || MAX_CHAINS, MAX_CHAINS);

                let allPokemon = [];

                // 2) fetch chains in batches
                for (let start = 1; start <= totalChains; start += BATCH_CHAIN_SIZE) {
                    const end = Math.min(start + BATCH_CHAIN_SIZE - 1, totalChains);

                    // create array of fetch promises for chains in this batch
                    const chainPromises = [];
                    for (let i = start; i <= end; i++) {
                        chainPromises.push(
                            fetch(`https://pokeapi.co/api/v2/evolution-chain/${i}`).then((r) => {
                                if (!r.ok) return null;
                                return r.json().catch(() => null);
                            })
                        );
                    }

                    const chainResults = await Promise.all(chainPromises);

                    // for each chain, extract species names in evolutionary order
                    const speciesNamesOrdered = [];
                    chainResults.forEach((chainData) => {
                        if (!chainData || !chainData.chain) return;
                        let node = chainData.chain;
                        // traverse chain
                        while (node) {
                            if (node.species && node.species.name) {
                                speciesNamesOrdered.push(node.species.name);
                            }
                            node = (node.evolves_to && node.evolves_to[0]) || null;
                        }
                    });

                    // 3) Remove duplicates while keeping order
                    const uniqueNames = [...new Set(speciesNamesOrdered)];

                    // 4) Fetch details in smaller slices to avoid overload
                    const sliceSize = 30;
                    for (let s = 0; s < uniqueNames.length; s += sliceSize) {
                        const slice = uniqueNames.slice(s, s + sliceSize);
                        const detailPromises = slice.map((name) =>
                            fetch(`https://pokeapi.co/api/v2/pokemon/${name}`).then((r) =>
                                r.ok ? r.json().catch(() => null) : null
                            )
                        );
                        const details = await Promise.all(detailPromises);
                        // push valid details
                        details.forEach((d) => {
                            if (d && d.id && d.sprites) allPokemon.push(d);
                        });
                        // slight pause to be polite to API
                        await new Promise((res) => setTimeout(res, 120));
                    }

                    // update UI progressively (staggered render)
                    if (mountedRef.current) setPokemonList((prev) => [...prev, ...allPokemon.slice(prev.length)]);
                }

                // final set (dedupe by id and keep order)
                const deduped = [];
                const seen = new Set();
                allPokemon.forEach((p) => {
                    if (!seen.has(p.id)) {
                        seen.add(p.id);
                        deduped.push(p);
                    }
                });

                if (mountedRef.current) setPokemonList(deduped);
            } catch (err) {
                console.error("fetch evolution chains error:", err);
            } finally {
                if (mountedRef.current) setLoading(false);
            }
        };

        fetchAllEvolutionChains();

        return () => {
            mountedRef.current = false;
        };
    }, []);

    const filtered = pokemonList.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="pokemon-grid-page">
            <header className="hero">
                <h1>Pokédex</h1>
                <p>Temukan semua Pokémon — diurutkan berdasarkan rantai evolusi.</p>
            </header>

            <div className="search-wrap">
                <input
                    className="search-input"
                    placeholder="Cari Pokemon..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <main className="pokemon-grid">
                {loading && (
                    <div className="loading">Memuat Pokémon... (harap tunggu)</div>
                )}

                {filtered.map((pokemon, idx) => (
                    <PokemonCard
                        key={pokemon.id}
                        id={pokemon.id}
                        name={pokemon.name}
                        image={
                            pokemon.sprites?.other?.["official-artwork"]?.front_default ||
                            pokemon.sprites?.front_default ||
                            ""
                        }
                        type={pokemon.types?.[0]?.type?.name || "normal"}
                        delay={idx * 0.04}
                    />
                ))}
            </main>
        </div>
    );
};

export default PokemonGrid;
