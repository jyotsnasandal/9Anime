import httpx
import json
from dotenv import load_dotenv
import os
from supabase import create_client,Client

load_dotenv()

url: str = os.getenv("SUPABASE_URL")
key: str = os.getenv("SUPABASE_KEY")

supabase: SupabaseClient = create_client(url, key)

ANILIST_API_URL = "https://graphql.anilist.co"

TrendingNowQuery = """
    query($season:MediaSeason,$seasonYear:Int $nextSeason:MediaSeason,$nextYear:Int){trending:Page(page:1,perPage:10){media(sort:TRENDING_DESC,type:ANIME,isAdult:false){...media}}season:Page(page:1,perPage:6){media(season:$season,seasonYear:$seasonYear,sort:POPULARITY_DESC,type:ANIME,isAdult:false){...media}}nextSeason:Page(page:1,perPage:10){media(season:$nextSeason,seasonYear:$nextYear,sort:POPULARITY_DESC,type:ANIME,isAdult:false){...media}}popular:Page(page:1,perPage:6){media(sort:POPULARITY_DESC,type:ANIME,isAdult:false){...media}}top:Page(page:1,perPage:10){media(sort:SCORE_DESC,type:ANIME,isAdult:false){...media}}}fragment media on Media{id title{userPreferred}coverImage{extraLarge large color}startDate{year month day}endDate{year month day}bannerImage season seasonYear description type format status(version:2)episodes duration chapters volumes genres isAdult weightedScore popularity mediaListEntry{id status}nextAiringEpisode{airingAt timeUntilAiring episode}studios(isMain:true){edges{isMain node{id name}}}} """


def fetch_trending_now(client: httpx.Client, nextSeason: str, nextYear: int, season: str, seasonYear: int)->dict:
    response=client.post(
        ANILIST_API_URL,
        json={
            "query": TrendingNowQuery,
            "variables": {
                "nextSeason": nextSeason,
                "nextYear": nextYear,
                "season": season,
                "seasonYear": seasonYear
            }
        },
        headers={"Content-Type": "application/json"},
    )
    response.raise_for_status()
    payload=response.json()
    if payload.get("errors"):
        raise ValueError(f"AniList GraphQL returned errors: {payload['errors']}")
    return payload.get("data", {})


def normalize_media(media: dict) -> dict:
    return {
        "id": media.get("id"),
    }
    
    
    
def main():
    print(repr(url), repr(key))
    with httpx.Client() as client:
        next_season = "WINTER"
        next_year = 2027   
        season = "FALL"
        season_year = 2026
        trending_data = fetch_trending_now(client, next_season, next_year, season, season_year)
        trending = [normalize_media(m) for m in trending_data["trending"]["media"]]
        print(json.dumps(trending, indent=1))
        for media in trending:
            response =supabase.table("trending").insert({"ani_id": media["id"]}).execute()
        
        
        
        
        
if __name__ == "__main__":
    main()
        
        
        