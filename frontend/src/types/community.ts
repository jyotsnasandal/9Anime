export interface communitytags {
    id:number;
    name:string;
    slug:string;
    createdAt:Date;
    
}

export interface communityposts {
    id:number;
    title:string;
    description:string; 
    user_id:string;
    user_name:string;
   created_at:Date;
}