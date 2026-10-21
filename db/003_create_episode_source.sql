CREATE TABLE public.episode_sources (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    episode_id BIGINT NOT NULL
        REFERENCES public.episodes(id)
        ON DELETE CASCADE,

    source_name TEXT NOT NULL DEFAULT 'anikoto',
    episode_embed_id TEXT,
    language_type TEXT NOT NULL
        CHECK (language_type IN ('sub', 'dub', 'other')),

    embed_url TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (episode_id, source_name, language_type)
);