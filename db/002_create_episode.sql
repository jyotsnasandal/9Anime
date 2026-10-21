CREATE TABLE public.episodes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    anime_id BIGINT NOT NULL
        REFERENCES public.anime(id)
        ON DELETE CASCADE,

    source_episode_id TEXT NOT NULL UNIQUE,

    episode_number NUMERIC(6,2) NOT NULL,
    title TEXT,
    jp_title TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (anime_id, episode_number)
);