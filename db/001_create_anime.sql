CREATE TABLE public.anime(
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    source_id TEXT NOT NULL,
    source TEXT,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    aired_on TEXT,
    poster TEXT,
    status TEXT,
    background_image TEXT,
    genres TEXT[] DEFAULT '{}',
    studios TEXT[] DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
)