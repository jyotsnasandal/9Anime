import "./Community.css";
import { useQuery } from "@tanstack/react-query";
import { getCommunityMessages, getCommunityTags } from "../services/community";
import { formatDistanceToNow } from "date-fns";
import { useEffect, useState } from "react";
import  ThreadCard  from "../components/community/thread_card";
export default function Community() {
  const [isThreadCardOpen, setIsThreadCardOpen] = useState(false);

  const{
    data: communityTags,

  } = useQuery({
    queryKey: ["communitytags"],
    queryFn: async () => {
      const response = await getCommunityTags();
      return response;
    },
  });

  const{
    data:communityMessages,
   isLoading,

  }=useQuery({
    queryKey:["communitymessages"],
    queryFn:async()=>{
      const response=await getCommunityMessages();
      return response;
    }
  })
  
  function TimeAgo({ date }: { date: string | Date }) {
    const [time, setTime] = useState("");

    useEffect(() => {
        const updateTime = () => {
            setTime(
                formatDistanceToNow(date instanceof Date ? date : new Date(date), {
                    addSuffix: true
                })
            );
        };

        updateTime();

        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, [date]);

    return <span className="date">{time}</span>;
}
 


    
  return (
    <div className="community-page">
      {isThreadCardOpen && (
        <ThreadCard
          tags={communityTags ?? []}
          onClose={() => setIsThreadCardOpen(false)}
        />
      )}
      
      <div className="community-header">
        <div className="community-title">
          <span>Community</span>
          <span className="community-subtitle">_</span>
        </div>

        <button
          className="thread-button"
          onClick={() => setIsThreadCardOpen(true)}
        >
          + new thread
        </button>
      </div>

      <div className="community-sections">
        <div className="community-section-left">
          <div className="filter-buttons">
            <button className="filter-button">hot</button>
            <button className="filter-button">new</button>
            <button className="filter-button">top</button>
            <button className="filter-button">controversial</button>
          </div>

          <div className="community-content">
            {communityMessages?.map((messages)=>
            
               <div className="community-post">
              <div className="community-votes">
                <span>[00]</span>
                <span className="community-vote-text">votes</span>
              </div>
              <div className="community-post-content">
             
                <div className="community-post-title">
                  <span>[ {messages.title} ]</span>
                </div>
                <div className="community-post-body">
                  <span>{messages.description}</span>
                </div>
                <div className="community-about-author-row">
                <div className="community-tag-pill">
                {messages.community_tags.name}
                </div>
                <span className="author-name">
                  by [ {messages.username} ]
                  
                </span>
  
<TimeAgo date={messages.created_at}/>
</div>
              </div>
            </div>
            )}
         
          </div>
        </div>
        <div className="community-section-right">
          <div className="rules-section">
            <div className="rules-header">// welcome</div>
            <div className="rules-content">
              <span>
                A place for anime fans to share their thoughts, discuss their
                favourite shows, discover hidden gems, ask questions, and
                connect with fellow fans. Whether you want to recommend an
                underrated anime, debate an ending, or just talk about what
                you're watching, there's a place for you here. Stay respectful,
                keep it fun, and let the discussions begin.
              </span>
            </div>
          </div>

          <div className="categories-section">
            <div className="categories-header">
              <span className="hashtags">##</span>categories
            </div>
          </div>
          <div className="categories-content">
            {communityTags?.map((tag)=>(
              <div className="category-item" key={tag.id}>
                <div className="category-name">{tag.name}</div>
                <div className="category-count">[00]</div>
              </div>
            ))}
           
          </div>
               <div className="contributer-section">
            <div className="contributer-header">
              <span className="hashtags">##</span>top contributers
            </div>
          </div>
          <div className="contributer-content">
            <div className="contributer-item">
              <div className="contributer-name">PixelSenpai_448</div>
              <div className="contributer-count">[100]</div>{" "}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
