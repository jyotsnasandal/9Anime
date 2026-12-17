-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.anime (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  source_id text NOT NULL,
  source text,
  title text NOT NULL,
  slug text NOT NULL,
  description text,
  aired_on text,
  poster text,
  status text,
  background_image text,
  genres ARRAY DEFAULT '{}'::text[],
  studios ARRAY DEFAULT '{}'::text[],
  created_at timestamp without time zone DEFAULT now(),
  updated_at timestamp without time zone DEFAULT now(),
  rating text,
  is_dub bigint,
  is_sub bigint,
  duration text,
  score double precision,
  type text,
  mal_id bigint,
  ani_id bigint,
  s_id bigint,
  CONSTRAINT anime_pkey PRIMARY KEY (id)
);
CREATE TABLE public.episodes (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  anime_id bigint NOT NULL,
  source_episode_id text NOT NULL UNIQUE,
  episode_number numeric NOT NULL,
  title text,
  jp_title text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT episodes_pkey PRIMARY KEY (id),
  CONSTRAINT episodes_anime_id_fkey FOREIGN KEY (anime_id) REFERENCES public.anime(id)
);
CREATE TABLE public.episode_sources (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  episode_id bigint NOT NULL,
  source_name text NOT NULL DEFAULT 'anikoto'::text,
  episode_embed_id text,
  language_type text NOT NULL CHECK (language_type = ANY (ARRAY['sub'::text, 'dub'::text, 'other'::text])),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  sub_url text,
  dub_url text,
  CONSTRAINT episode_sources_pkey PRIMARY KEY (id),
  CONSTRAINT episode_sources_episode_id_fkey FOREIGN KEY (episode_id) REFERENCES public.episodes(id)
);
CREATE TABLE public.anime_rating (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  userid uuid DEFAULT gen_random_uuid(),
  anime_id bigint,
  rating bigint,
  CONSTRAINT anime_rating_pkey PRIMARY KEY (id),
  CONSTRAINT anime_rating_anime_id_fkey FOREIGN KEY (anime_id) REFERENCES public.anime(id)
);
CREATE TABLE public.community_tags (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  name text,
  slug text,
  CONSTRAINT community_tags_pkey PRIMARY KEY (id)
);
CREATE TABLE public.community (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  user_id text,
  username text,
  tag_id bigint,
  title text,
  description text,
  CONSTRAINT community_pkey PRIMARY KEY (id),
  CONSTRAINT community_tag_id_fkey FOREIGN KEY (tag_id) REFERENCES public.community_tags(id)
);
CREATE TABLE public.news_tags (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  CONSTRAINT news_tags_pkey PRIMARY KEY (id)
);
CREATE TABLE public.news (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  img_link text,
  tag uuid,
  title text,
  description text,
  author text,
  CONSTRAINT news_pkey PRIMARY KEY (id),
  CONSTRAINT news_tag_fkey FOREIGN KEY (tag) REFERENCES public.news_tags(id)
);
CREATE TABLE public.trending (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  ani_id bigint,
  CONSTRAINT trending_pkey PRIMARY KEY (id)
);