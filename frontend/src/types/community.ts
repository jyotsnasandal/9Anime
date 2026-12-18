export interface communitytags {
    id:number;
    name:string;
    slug:string;
    createdAt:Date;
    
}

export interface communityposts {
    id:number;
    created_at:Date;
    user_id:string;
    username:string;
    tag_id:number;
    title:string;
    description:string; 
    community_tags:{
        name:string;
    };
}